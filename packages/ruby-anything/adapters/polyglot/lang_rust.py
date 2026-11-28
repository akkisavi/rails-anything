"""Rust support for the polyglot adapter.

Analysis: free `fn` items (pub or private); fns inside `impl`/`trait` blocks are listed as kind=method
(not recordable); fns inside inline `mod` blocks and generic fns are skipped.
Driver: the target file is mounted as `#[path] mod target` in a generated main.rs (a private target fn is
made `pub` in the /tmp copy), with a hand-written JSON decoder/encoder (no crates, no serde), compiled
with plain `rustc`. `Result::Err(e)` -> raise type "Err"; panics -> raise type "panic" with the line.
"""
import os
import re
import subprocess

from harness import unit_record

EXTS = {".rs"}
THROW = r"\bpanic!\(|\bErr\(|\bunreachable!\(|\bassert!\("
FN_RE = re.compile(r'^[ \t]*((?:pub(?:\([^)]*\))?\s+)?(?:(?:const|async|unsafe|extern\s+"[^"]*")\s+)*fn\s+(\w+)\s*(<[^>]*>)?\s*\()', re.M)
BLOCK_RE = re.compile(r"^[ \t]*(?:pub(?:\([^)]*\))?\s+)?(?:unsafe\s+)?(impl|trait|mod)\b([^{;]*)\{", re.M)
CHAR_LIT = re.compile(r"'(?:\\.[^']*|[^\\'])'")


def runtime():
    return subprocess.run(["rustc", "--version"], capture_output=True, text=True).stdout.strip()


def imports(text):
    skip = {"std", "core", "alloc", "crate", "self", "super"}
    return sorted({m for m in re.findall(r"^\s*(?:pub\s+)?use\s+(\w+)", text, re.M)} - skip)


def match_delim(text, i, open_c, close_c):
    """Index of the delimiter closing the one at i; skips strings, char literals (not lifetimes) and comments."""
    depth, n = 0, len(text)
    while i < n:
        c, two = text[i], text[i:i + 2]
        if two == "//":
            j = text.find("\n", i)
            i = n if j < 0 else j
            continue
        if two == "/*":
            j = text.find("*/", i + 2)
            i = n if j < 0 else j + 2
            continue
        if c == '"':
            i += 1
            while i < n and text[i] != '"':
                i += 2 if text[i] == "\\" else 1
        elif c == "'":
            m = CHAR_LIT.match(text, i)
            if m:
                i = m.end() - 1
        elif c == open_c:
            depth += 1
        elif c == close_c:
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return n - 1


def split_top(raw):
    parts, depth, cur = [], 0, ""
    for ch in raw:
        if ch in "<([":
            depth += 1
        elif ch in ">)]":
            depth -= 1
        if ch == "," and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += ch
    return [p.strip() for p in parts + [cur] if p.strip()]


def parse_params(raw):
    params = []
    for part in split_top(raw):
        if re.fullmatch(r"&?\s*(mut\s+)?self(\s*:.*)?", part):
            continue
        name, _, typ = part.partition(":")
        params.append({"name": re.sub(r"^mut\s+", "", name.strip()), "annotation": re.sub(r"&\s*'\w+\s+", "&", typ.strip()),
                       "default": None, "kind": "positional"})
    return params


def analyze_file(rel, text):
    module = os.path.splitext(rel)[0].replace("/", ".")
    blocks = []  # (start, end, kind, owner)
    for m in BLOCK_RE.finditer(text):
        header = m.group(2).split(" where ")[0]
        if m.group(1) == "impl":
            header = header.split(" for ")[-1]
            header = re.sub(r"^\s*<[^>]*>", "", header)  # impl<T> generics
        owner = (re.search(r"\w+", header) or [None])[0] if m.group(1) != "mod" else None
        blocks.append((m.start(), match_delim(text, m.end() - 1, "{", "}"), m.group(1), owner))
    units, done_to = [], -1
    for m in FN_RE.finditer(text):
        start, name = m.start(1), m.group(2)
        if start < done_to or (m.group(3) and not re.fullmatch(r"<\s*('\w+\s*,?\s*)+>", m.group(3))):
            continue  # nested fn, or generic fn
        inside = [b for b in blocks if b[0] < start < b[1]]
        if any(b[2] == "mod" for b in inside):
            continue
        paren = m.end() - 1
        close = match_delim(text, paren, "(", ")")
        tail = re.match(r"\s*(?:->\s*([^{;]+?))?\s*(?:where[^{;]*)?([{;])", text[close + 1:])
        if not tail or tail.group(2) == ";":
            continue  # bodiless trait method
        end = match_delim(text, close + 1 + tail.end() - 1, "{", "}")
        owner = inside[-1][3] if inside else None
        if name == "main" and not owner:
            continue
        units.append(unit_record(rel, module, name, start, end, text, parse_params(text[paren + 1:close]),
                                 (tail.group(1) or "").strip() or None, THROW, owner=owner))
        done_to = end
    return units


DRIVER = r'''#![allow(warnings)]
use std::fmt::Write as _;
use std::panic::{self, AssertUnwindSafe};
use std::sync::Mutex;

#[path = "__TARGET__"]
mod target;

#[derive(Clone)]
enum J { Null, Bool(bool), Num(String), Str(String), Arr(Vec<J>), Obj(Vec<(String, J)>) }

struct P<'a> { s: &'a [u8], i: usize }

impl<'a> P<'a> {
    fn ws(&mut self) { while self.i < self.s.len() && (self.s[self.i] as char).is_ascii_whitespace() { self.i += 1; } }
    fn val(&mut self) -> Result<J, String> {
        self.ws();
        if self.i >= self.s.len() { return Err("unexpected end of input".into()); }
        match self.s[self.i] {
            b'n' => { self.i += 4; Ok(J::Null) }
            b't' => { self.i += 4; Ok(J::Bool(true)) }
            b'f' => { self.i += 5; Ok(J::Bool(false)) }
            b'"' => Ok(J::Str(self.string()?)),
            b'[' => {
                self.i += 1;
                let mut v = vec![];
                loop {
                    self.ws();
                    if self.s[self.i] == b']' { self.i += 1; break; }
                    v.push(self.val()?);
                    self.ws();
                    if self.s[self.i] == b',' { self.i += 1; }
                }
                Ok(J::Arr(v))
            }
            b'{' => {
                self.i += 1;
                let mut v = vec![];
                loop {
                    self.ws();
                    if self.s[self.i] == b'}' { self.i += 1; break; }
                    let k = self.string()?;
                    self.ws();
                    self.i += 1; // ':'
                    v.push((k, self.val()?));
                    self.ws();
                    if self.s[self.i] == b',' { self.i += 1; }
                }
                Ok(J::Obj(v))
            }
            _ => {
                let st = self.i;
                while self.i < self.s.len() && matches!(self.s[self.i], b'-' | b'+' | b'.' | b'e' | b'E' | b'0'..=b'9') { self.i += 1; }
                if st == self.i { return Err(format!("bad json at {}", st)); }
                Ok(J::Num(String::from_utf8_lossy(&self.s[st..self.i]).into_owned()))
            }
        }
    }
    fn hex4(&mut self) -> Result<u32, String> {
        let h = std::str::from_utf8(&self.s[self.i..self.i + 4]).map_err(|e| e.to_string())?;
        self.i += 4;
        u32::from_str_radix(h, 16).map_err(|e| e.to_string())
    }
    fn string(&mut self) -> Result<String, String> {
        self.i += 1;
        let mut out: Vec<u8> = Vec::new();
        loop {
            let c = self.s[self.i];
            self.i += 1;
            match c {
                b'"' => break,
                b'\\' => {
                    let e = self.s[self.i];
                    self.i += 1;
                    match e {
                        b'n' => out.push(b'\n'),
                        b't' => out.push(b'\t'),
                        b'r' => out.push(b'\r'),
                        b'b' => out.push(8),
                        b'f' => out.push(12),
                        b'u' => {
                            let mut cp = self.hex4()?;
                            if (0xD800..0xDC00).contains(&cp) && self.s[self.i] == b'\\' && self.s[self.i + 1] == b'u' {
                                self.i += 2;
                                let lo = self.hex4()?;
                                cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00);
                            }
                            let ch = char::from_u32(cp).unwrap_or('\u{FFFD}');
                            let mut b = [0u8; 4];
                            out.extend_from_slice(ch.encode_utf8(&mut b).as_bytes());
                        }
                        o => out.push(o),
                    }
                }
                _ => out.push(c),
            }
        }
        Ok(String::from_utf8_lossy(&out).into_owned())
    }
}

trait Dec: Sized { fn dec(j: &J) -> Result<Self, String>; }

macro_rules! dec_int {
    ($($t:ty),*) => {$(
        impl Dec for $t {
            fn dec(j: &J) -> Result<Self, String> {
                match j {
                    J::Num(s) => s.parse::<$t>().map_err(|e| format!("{}: {}", s, e)),
                    _ => Err(format!("expected integer for {}", stringify!($t))),
                }
            }
        }
    )*};
}
dec_int!(i8, i16, i32, i64, u8, u16, u32, u64, usize, isize);

fn special(s: &str) -> Result<f64, String> {
    match s {
        "nan" => Ok(f64::NAN),
        "inf" => Ok(f64::INFINITY),
        "-inf" => Ok(f64::NEG_INFINITY),
        "-0.0" => Ok(-0.0f64),
        o => o.parse::<f64>().map_err(|e| e.to_string()),
    }
}

fn dec_f64(j: &J) -> Result<f64, String> {
    match j {
        J::Num(s) => s.parse::<f64>().map_err(|e| e.to_string()),
        J::Obj(kv) => {
            for (k, v) in kv {
                if k == "$float" { if let J::Str(s) = v { return special(s); } }
            }
            Err("bad float tag".into())
        }
        _ => Err("expected float".into()),
    }
}

impl Dec for f64 { fn dec(j: &J) -> Result<Self, String> { dec_f64(j) } }
impl Dec for f32 { fn dec(j: &J) -> Result<Self, String> { dec_f64(j).map(|x| x as f32) } }
impl Dec for bool { fn dec(j: &J) -> Result<Self, String> { if let J::Bool(b) = j { Ok(*b) } else { Err("expected bool".into()) } } }
impl Dec for String { fn dec(j: &J) -> Result<Self, String> { if let J::Str(s) = j { Ok(s.clone()) } else { Err("expected string".into()) } } }
impl<T: Dec> Dec for Vec<T> {
    fn dec(j: &J) -> Result<Self, String> { if let J::Arr(v) = j { v.iter().map(T::dec).collect() } else { Err("expected array".into()) } }
}
impl<T: Dec> Dec for Option<T> {
    fn dec(j: &J) -> Result<Self, String> { if let J::Null = j { Ok(None) } else { T::dec(j).map(Some) } }
}

trait Enc { fn enc(&self, o: &mut String); }

macro_rules! enc_int {
    ($($t:ty),*) => {$( impl Enc for $t { fn enc(&self, o: &mut String) { let _ = write!(o, "{}", self); } } )*};
}
enc_int!(i8, i16, i32, i64, u8, u16, u32, u64, usize, isize, bool);

fn enc_f64(x: f64, o: &mut String) {
    if x.is_nan() { o.push_str("{\"$float\":\"nan\"}"); }
    else if x.is_infinite() { o.push_str(if x > 0.0 { "{\"$float\":\"inf\"}" } else { "{\"$float\":\"-inf\"}" }); }
    else if x == 0.0 && x.is_sign_negative() { o.push_str("{\"$float\":\"-0.0\"}"); }
    else if x.abs() >= 1e16 || (x != 0.0 && x.abs() < 1e-4) { let _ = write!(o, "{:e}", x); }
    else if x == x.trunc() { let _ = write!(o, "{:.1}", x); }
    else { let _ = write!(o, "{}", x); }
}

fn esc(s: &str, o: &mut String) {
    o.push('"');
    for c in s.chars() {
        match c {
            '"' => o.push_str("\\\""),
            '\\' => o.push_str("\\\\"),
            '\n' => o.push_str("\\n"),
            '\r' => o.push_str("\\r"),
            '\t' => o.push_str("\\t"),
            c if (c as u32) < 0x20 => { let _ = write!(o, "\\u{:04x}", c as u32); }
            c => o.push(c),
        }
    }
    o.push('"');
}

impl Enc for f64 { fn enc(&self, o: &mut String) { enc_f64(*self, o); } }
impl Enc for f32 { fn enc(&self, o: &mut String) { enc_f64(format!("{}", self).parse::<f64>().unwrap(), o); } }
impl Enc for String { fn enc(&self, o: &mut String) { esc(self, o); } }
impl Enc for str { fn enc(&self, o: &mut String) { esc(self, o); } }
impl Enc for () { fn enc(&self, o: &mut String) { o.push_str("null"); } }
impl<T: Enc> Enc for Vec<T> {
    fn enc(&self, o: &mut String) {
        o.push('[');
        for (i, x) in self.iter().enumerate() { if i > 0 { o.push(','); } x.enc(o); }
        o.push(']');
    }
}
impl<T: Enc> Enc for Option<T> { fn enc(&self, o: &mut String) { match self { Some(x) => x.enc(o), None => o.push_str("null") } } }

static PANIC: Mutex<Option<(String, u32)>> = Mutex::new(None);

fn raise(t: &str, m: &str, line: u32) -> String {
    let mut o = String::from("{\"kind\":\"raise\",\"type\":");
    esc(t, &mut o);
    o.push_str(",\"message\":");
    esc(m, &mut o);
    if line > 0 { let _ = write!(o, ",\"raise_line\":{}", line); }
    o.push('}');
    o
}

fn run(f: &dyn Fn() -> Result<String, String>) -> String {
    match panic::catch_unwind(AssertUnwindSafe(|| f())) {
        Ok(Ok(v)) => format!("{{\"kind\":\"return\",\"value\":{}}}", v),
        Ok(Err(m)) => raise("Err", &m, 0),
        Err(_) => {
            let (m, l) = PANIC.lock().unwrap_or_else(|e| e.into_inner()).take().unwrap_or(("panic".to_string(), 0));
            raise("panic", &m, l)
        }
    }
}

fn write_result(body: String) {
    if let Ok(p) = std::env::var("PP_RESULT") { let _ = std::fs::write(p, body); }
}

fn finish(outcome: String) { write_result(format!("{{\"outcome\":{}}}", outcome)); }

fn main() {
    panic::set_hook(Box::new(|info| {
        let msg = if let Some(s) = info.payload().downcast_ref::<&str>() { s.to_string() }
            else if let Some(s) = info.payload().downcast_ref::<String>() { s.clone() }
            else { "panic".to_string() };
        let line = info.location().filter(|l| l.file().ends_with("__FILE__")).map(|l| l.line()).unwrap_or(0);
        *PANIC.lock().unwrap_or_else(|e| e.into_inner()) = Some((msg, line));
    }));
    let mut inp = String::new();
    let _ = std::io::Read::read_to_string(&mut std::io::stdin(), &mut inp);
    let req = P { s: inp.as_bytes(), i: 0 }.val().unwrap_or(J::Null);
    let (mut mode, mut args, mut iters) = ("call".to_string(), Vec::<J>::new(), 1usize);
    if let J::Obj(kv) = &req {
        for (k, v) in kv {
            match (k.as_str(), v) {
                ("mode", J::Str(s)) => mode = s.clone(),
                ("args", J::Arr(a)) => args = a.clone(),
                ("iterations", J::Num(n)) => iters = n.parse().unwrap_or(1),
                _ => {}
            }
        }
    }
__DECODE__
    let call = || -> Result<String, String> {
__CALL__
    };
    if mode == "bench" {
        let mut samples: Vec<u128> = Vec::new();
        for _ in 0..iters {
            let t = std::time::Instant::now();
            let _ = run(&call);
            samples.push(t.elapsed().as_nanos());
        }
        let list: Vec<String> = samples.iter().map(|s| s.to_string()).collect();
        write_result(format!("{{\"samples_ns\":[{}]}}", list.join(",")));
        return;
    }
    finish(run(&call));
}
'''


def prepare(src, rel, unit, work):
    if unit["kind"] != "function":
        raise SystemExit("only free Rust functions can be recorded")
    path = os.path.join(src, rel)
    text = open(path, encoding="utf-8").read()
    if not unit["source"].startswith("pub"):  # private fns become reachable from the driver
        text = text.replace(unit["source"], "pub " + unit["source"], 1)
        open(path, "w", encoding="utf-8").write(text)

    decode, args = [], []
    for i, p in enumerate(unit["params"]):
        typ = p["annotation"]
        by_ref = typ.startswith("&")
        inner = typ.lstrip("&").strip()
        owned = {"str": "String"}.get(inner, re.sub(r"^\[(.*)\]$", r"Vec<\1>", inner))
        decode.append(f"    let a{i}: {owned} = match args.get({i}).map(|j| <{owned} as Dec>::dec(j)) {{\n"
                      f"        Some(Ok(v)) => v,\n"
                      f"        Some(Err(e)) => {{ finish(raise(\"TypeError\", &e, 0)); return; }}\n"
                      f"        None => {{ finish(raise(\"TypeError\", \"missing argument {i}\", 0)); return; }}\n    }};")
        args.append(f"&a{i}" if by_ref else f"a{i}.clone()")
    call = f"target::{unit['name']}({', '.join(args)})"
    ret = unit["returns"] or "()"
    enc = "let mut o = String::new();\n        Enc::enc(&v, &mut o);\n        Ok(o)"
    if ret.startswith("Result<") or re.match(r"^(\w+::)*Result<", ret):
        err = split_top(ret[ret.index("<") + 1:ret.rindex(">")])
        etype = err[1] if len(err) > 1 else "String"
        shown = etype.split("::")[-1]
        display = shown in ("String", "&str", "str") or etype.startswith("Box<") or len(err) < 2 or \
            re.search(r"impl\s+(?:std::)?(?:fmt::)?Display\s+for\s+(?:\w+::)*" + re.escape(shown) + r"\b", text)
        body = f"        match {call} {{\n            Ok(v) => {{ {enc} }}\n            Err(e) => Err(format!(\"{'{}' if display else '{:?}'}\", e)),\n        }}"
    else:
        body = f"        let v = {call};\n        {enc}"
    driver = DRIVER.replace("__DECODE__", "\n".join(decode)).replace("__CALL__", body) \
                   .replace("__FILE__", os.path.basename(rel)).replace("__TARGET__", path)
    drv_dir = os.path.join(work, "drv")
    os.makedirs(drv_dir, exist_ok=True)
    open(os.path.join(drv_dir, "main.rs"), "w", encoding="utf-8").write(driver)
    out = os.path.join(work, "ppdrv")
    subprocess.run(["rustc", "--edition", "2021", "-O", "-C", "debuginfo=0", "-C", "panic=unwind", "-C", "overflow-checks=on",
                    "-A", "warnings", "-o", out, os.path.join(drv_dir, "main.rs")],
                   cwd=work, env=dict(os.environ, HOME=work), check=True, capture_output=True)
    return [out]
