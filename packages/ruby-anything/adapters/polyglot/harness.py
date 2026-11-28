"""PortPilot polyglot adapter: one orchestrator for languages that need a generated driver.

Runs INSIDE the sandbox only (python3 is always present there). The language comes from the
PORTPILOT_LANGUAGE environment variable; `lang_<language>.py` next to this file supplies:

  EXTS                     file extensions to analyze
  SKIP_DIRS                extra folders to skip (optional)
  analyze_file(rel, text)  -> list of unit dicts (static analysis; nothing is executed)
  prepare(src, rel, unit, work) -> argv of a driver program, compiled in `work` (a /tmp copy)

Driver contract (every language): `argv` is run once per case with cwd = a fresh scratch dir.
stdin = one JSON object {"mode": "call"|"bench", "args": [...], "iterations": N}.
The driver writes ONE JSON object to the file named by env PP_RESULT:
  call:  {"outcome": {"kind": "return", "value": V} | {"kind": "raise", "type": T, "message": M, "raise_line": L?}}
  bench: {"samples_ns": [...]}
Anything the user code prints goes to the driver's real stdout/stderr and is captured as the case output.
Values use the shared tagged encoding ($float for nan/inf/-0.0 and exact doubles).
"""
import base64
import hashlib
import importlib
import json
import math
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import time

SRC = os.environ.get("PORTPILOT_SRC", "/work/src")
HERE = os.path.dirname(os.path.abspath(__file__))
LANG_NAME = os.environ.get("PORTPILOT_LANGUAGE", "")
REAL_STDOUT = sys.stdout


def emit(event, **data):
    data["event"] = event
    REAL_STDOUT.write(json.dumps(data, ensure_ascii=False, allow_nan=False) + "\n")
    REAL_STDOUT.flush()


def load_lang():
    if not re.fullmatch(r"[a-z]+", LANG_NAME or ""):
        raise SystemExit("PORTPILOT_LANGUAGE missing")
    sys.path.insert(0, HERE)
    return importlib.import_module("lang_" + LANG_NAME)


# ------------------------------------------------------------------ shared static-analysis helpers
def line_of(text, index):
    return text.count("\n", 0, index) + 1


def match_brace(text, open_index):
    """Index of the brace closing the one at open_index (skips strings and // # /* */ comments)."""
    depth, i, n = 0, open_index, len(text)
    while i < n:
        c = text[i]
        two = text[i:i + 2]
        if two == "//" or c == "#" and LANG_NAME in ("php", "ruby"):
            j = text.find("\n", i)
            i = n if j < 0 else j
            continue
        if two == "/*":
            j = text.find("*/", i + 2)
            i = n if j < 0 else j + 2
            continue
        if c in "\"'`":
            q, i = c, i + 1
            while i < n and text[i] != q:
                i += 2 if text[i] == "\\" else 1
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return n - 1


def leading_comment(text, start, prefixes=("//", "///", "*", "/**", "#")):
    lines = text[:start].rstrip().split("\n")
    out = []
    while lines and lines[-1].strip().startswith(prefixes):
        out.append(lines.pop().strip().lstrip("/*# ").rstrip("*/ ").strip())
    return "\n".join(reversed([l for l in out if l])) or None


CALL_SKIP = {"if", "for", "while", "switch", "catch", "return", "func", "fn", "match", "new", "throw", "sizeof", "typeof",
             "elif", "foreach", "using", "lock", "when", "guard", "defer", "panic", "print", "println"}
EFFECT_RULES = [
    ("filesystem", r"\b(os\.(Create|WriteFile|Remove|Mkdir)|ioutil\.|File\.(Write|Create|Delete|Open)|Files\.(write|delete|create)|fs::|std::fs|fopen|file_put_contents|unlink|mkdir|FileManager|FileWriter|File\.write|File\.open|Dir\.mkdir)"),
    ("network", r"\b(http\.(Get|Post|NewRequest)|net\.Dial|HttpClient|URLSession|reqwest|curl_|file_get_contents\(\s*['\"]https?|Net::HTTP|URL\(|Socket)"),
    ("database", r"\b(sql\.Open|gorm|DbContext|JDBC|DriverManager|PDO|mysqli|ActiveRecord|diesel|sqlx)"),
    ("process", r"\b(exec\.Command|Process\.Start|ProcessBuilder|Runtime\.getRuntime|std::process|proc_open|shell_exec|system\(|`)"),
    ("stdout", r"\b(fmt\.Print|Console\.Write|System\.out|println!|print!|echo |print\(|puts |printf|NSLog)"),
    ("nondeterminism", r"\b(time\.Now|rand\.|DateTime\.Now|Random\(|System\.currentTimeMillis|Instant\.now|SystemTime::now|thread_rng|mt_rand|rand\(|Time\.now|Date\(\)|UUID)"),
    ("environment", r"\b(os\.Getenv|Environment\.GetEnvironmentVariable|System\.getenv|std::env|getenv|ENV\[|ProcessInfo\.processInfo\.environment)"),
]


def unit_record(rel, module, name, start, end, text, params, returns, throw_words, owner=None):
    body = text[start:end + 1]
    line_start, line_end = line_of(text, start), line_of(text, end)
    calls = sorted({m for m in re.findall(r"([A-Za-z_][\w.:]*)\s*[!]?\(", body) if m.split(".")[-1].split("::")[-1] not in CALL_SKIP and m != name})
    throw_lines = [line_start + i for i, l in enumerate(body.split("\n")) if re.search(throw_words, l)]
    complexity = 1 + len(re.findall(r"\b(if|for|while|case|catch|when|guard|elseif|elif|rescue)\b|&&|\|\||\?\s", body))
    loops = len(re.findall(r"\b(for|while|loop|foreach|each)\b", body))
    hints = ["nested loops: possible O(n^2) path - static hint, not measured"] if re.search(r"\b(for|while|foreach)\b[\s\S]*?\{[\s\S]*?\b(for|while|foreach)\b", body) else []
    return {
        "file": rel, "module": module, "name": name, "owner": owner,
        "qualified_name": f"{module}.{owner + '.' if owner else ''}{name}", "kind": "method" if owner else "function",
        "is_async": bool(re.search(r"\basync\b", body[:200])), "line_start": line_start, "line_end": line_end,
        "params": params, "returns": returns, "docstring": leading_comment(text, start), "source": body,
        "digest": "sha256:" + hashlib.sha256(body.encode()).hexdigest(), "calls": calls, "internal_deps": [],
        "side_effects": sorted(k for k, rx in EFFECT_RULES if re.search(rx, body)), "complexity": complexity,
        "loop_depth": 2 if hints else (1 if loops else 0), "perf_hints": hints, "raise_lines": throw_lines,
        "loc": line_end - line_start + 1,
    }


def analyze(lang):
    skip = {".git", "vendor", "node_modules", "target", "bin", "obj", "build", "dist", ".build", ".gradle", "out"} | set(getattr(lang, "SKIP_DIRS", ()))
    files = []
    for root, dirs, names in os.walk(SRC):
        dirs[:] = sorted(d for d in dirs if d not in skip and not d.startswith("."))
        files += [os.path.join(root, n) for n in sorted(names) if os.path.splitext(n)[1] in lang.EXTS]
    emit("log", message=f"found {len(files)} {LANG_NAME} files")
    units = []
    for path in files:
        rel = os.path.relpath(path, SRC).replace(os.sep, "/")
        text = open(path, encoding="utf-8", errors="replace").read()
        imports = getattr(lang, "imports", lambda t: [])(text)
        emit("file", path=rel, module=os.path.splitext(rel)[0].replace("/", "."), loc=text.count("\n") + 1,
             imports=imports, external=[i for i in imports if "." in i or "/" in i], classes=[],
             digest="sha256:" + hashlib.sha256(text.encode()).hexdigest())
        units += lang.analyze_file(rel, text)
    names = {u["name"] for u in units}
    for u in units:
        u["internal_deps"] = sorted({c.split(".")[-1].split("::")[-1] for c in u["calls"]} & names - {u["name"]})
        emit("unit", **u)
    emit("done")


# ------------------------------------------------------------------ value codec / input generation
def encode(v):
    if isinstance(v, float):
        if math.isnan(v):
            return {"$float": "nan"}
        if math.isinf(v):
            return {"$float": "inf" if v > 0 else "-inf"}
        if v == 0 and math.copysign(1, v) < 0:
            return {"$float": "-0.0"}
    if isinstance(v, list):
        return [encode(x) for x in v]
    return v


def kind_of(t):
    t = (t or "").replace(" ", "")
    if re.search(r"^(\[\]|Vec<|\w+\[\]$|List<|Array<|\[[A-Za-z]|array$|IEnumerable<|ArrayList<|IList<)", t) or t.endswith("[]"):
        return "list"
    tl = t.lower().lstrip("&").lstrip("?")
    if re.fullmatch(r"(string|str|&str|char\*|charsequence)", tl):
        return "string"
    if re.fullmatch(r"(bool|boolean)", tl):
        return "bool"
    if re.fullmatch(r"(float|double|f32|f64|float32|float64|decimal|cgfloat)", tl):
        return "float"
    if re.fullmatch(r"(int|long|short|byte|i8|i16|i32|i64|isize|u8|u16|u32|u64|usize|int8|int16|int32|int64|uint|uint8|uint16|uint32|uint64|integer|nint)", tl):
        return "int"
    return "any"


POOLS = {
    "string": ["", " ", "a", "Hello World", "  multiple   spaces  ", "UPPER lower", "ünïcödé café", "emoji 😀 here", "-0", "1h30m", "x" * 300, "!!!"],
    "int": [0, 1, -1, 2, 7, 255, 1000, 2 ** 31 - 1, -(2 ** 31)],
    "float": [0.0, 1.5, -2.25, 1e-9, 1e9, {"$float": "-0.0"}, {"$float": "nan"}],
    "bool": [True, False],
    "list": [[], [1], [1, 2, 3], [5, -3, 5], [0, 0, 0]],
    "any": ["", "a", 0, 1, -1],
}


def gen_value(rng, kind, mode):
    if mode != "fuzz":
        return rng.choice(POOLS[kind])
    if kind == "string":
        return "".join(rng.choice("abcXYZ019 -_.,!é\t") for _ in range(rng.randint(0, 24)))
    if kind == "int":
        return rng.choice([rng.randint(-10, 10), rng.randint(-10000, 10000)])
    if kind == "float":
        return rng.choice([round(rng.uniform(-1e6, 1e6), 3), float(rng.randint(-5, 5))])
    if kind == "bool":
        return rng.random() < 0.5
    if kind == "list":
        return [rng.randint(-50, 50) for _ in range(rng.randint(0, 6))]
    return rng.choice([0, 1, "s"])


def generate(params, count, seed, mode):
    rng, seen, out = random.Random(seed), set(), []
    kinds = [kind_of(p.get("annotation")) for p in params]
    for attempt in range(count * 20):
        if len(out) >= count:
            break
        args = []
        for i, k in enumerate(kinds):
            pool = POOLS[k]
            if mode != "fuzz" and i == 0 and len(out) < len(pool):
                args.append(pool[len(out) % len(pool)])
            else:
                args.append(gen_value(rng, k, mode))
        key = json.dumps(args, sort_keys=True)
        if key not in seen:
            seen.add(key)
            out.append({"args": args, "kwargs": {}, "origin": "fuzz" if mode == "fuzz" else "generated"})
    return out


# ------------------------------------------------------------------ running cases
def snapshot(root):
    effects = []
    for base, _dirs, files in os.walk(root):
        for name in files:
            full = os.path.join(base, name)
            data = open(full, "rb").read()
            effects.append({"path": os.path.relpath(full, root).replace(os.sep, "/"), "size": len(data),
                            "sha256": hashlib.sha256(data).hexdigest()})
    return sorted(effects, key=lambda e: e["path"])


def run_driver(argv, payload, timeout=5):
    with tempfile.TemporaryDirectory(prefix="pp-case-") as scratch, tempfile.TemporaryDirectory(prefix="pp-res-") as resdir:
        result_file = os.path.join(resdir, "result.json")
        env = dict(os.environ, PP_RESULT=result_file, HOME="/tmp")
        started = time.perf_counter_ns()
        try:
            proc = subprocess.run(argv, input=json.dumps(payload).encode(), cwd=scratch, env=env,
                                  capture_output=True, timeout=timeout)
            out, err, code = proc.stdout.decode("utf-8", "replace"), proc.stderr.decode("utf-8", "replace"), proc.returncode
        except subprocess.TimeoutExpired:
            out, err, code = "", "", -9
        duration = (time.perf_counter_ns() - started) // 1000
        effects = snapshot(scratch)
        result = None
        if os.path.exists(result_file):
            try:
                result = json.load(open(result_file, encoding="utf-8"))
            except ValueError:  # killed mid-write (memory or time limit)
                result = None
        if result is not None:
            pass
        elif code == -9:
            result = {"outcome": {"kind": "raise", "type": "Timeout", "message": f"case exceeded {timeout}s"}}
        else:  # crashed before writing a result (abort, segfault, uncaught runtime error)
            result = {"outcome": {"kind": "raise", "type": "Crash", "message": f"exit status {code}: {err.strip()[-300:]}"}}
            err = ""
        return result, out, err, effects, duration


def fill_raise_line(outcome, unit_source, line_start, raise_lines):
    """Languages whose errors carry no line: pick the raise site whose quoted literal starts the message."""
    if outcome.get("kind") != "raise" or outcome.get("raise_line") or not raise_lines:
        return
    msg = outcome.get("message", "")
    lines = unit_source.split("\n")
    for ln in raise_lines:
        text = lines[ln - line_start] if 0 <= ln - line_start < len(lines) else ""
        for lit in re.findall(r"[\"']([^\"'{}$%\\]{3,})", text):
            if lit.strip() and msg.startswith(lit.strip()[:20]):
                outcome["raise_line"] = ln
                return
    if len(raise_lines) == 1:
        outcome["raise_line"] = raise_lines[0]


def find_unit(lang, rel, function):
    path = os.path.realpath(os.path.join(SRC, rel))
    if not path.startswith(os.path.realpath(SRC) + os.sep):
        raise SystemExit("module_file escapes the source root")
    text = open(path, encoding="utf-8", errors="replace").read()
    for u in lang.analyze_file(rel, text):
        if u["name"] == function:
            return u
    emit("fatal", message=f"{function} not found in {rel}")
    sys.exit(2)


def build(lang, req):
    unit = find_unit(lang, req["module_file"], req["function"])
    work = tempfile.mkdtemp(prefix="pp-build-")
    shutil.copytree(SRC, os.path.join(work, "src"), symlinks=False, dirs_exist_ok=True)
    emit("log", message=f"building {LANG_NAME} driver for {req['function']}")
    try:
        argv = lang.prepare(os.path.join(work, "src"), req["module_file"], unit, work)
    except subprocess.CalledProcessError as exc:
        out = ((exc.stdout or b"") + (exc.stderr or b"")).decode("utf-8", "replace")
        emit("fatal", message=f"driver build failed: {out.strip()[-1200:]}")
        sys.exit(2)
    return unit, argv


def record(lang, req):
    unit, argv = build(lang, req)
    cases = list(req.get("cases", []))
    gen = req.get("generate") or {}
    if gen.get("count"):
        cases += generate(unit["params"], int(gen["count"]), int(gen.get("seed", 0)), gen.get("mode", "edge"))
    runtime = getattr(lang, "runtime", lambda: LANG_NAME)()
    emit("plan", total=len(cases), runtime=runtime)
    for index, case in enumerate(cases):
        results = []
        for _ in range(2):
            res, out, err, effects, dur = run_driver(argv, {"mode": "call", "args": case.get("args", []), "iterations": 1})
            outcome = res.get("outcome", {})
            fill_raise_line(outcome, unit["source"], unit["line_start"], unit["raise_lines"])
            results.append({"outcome": outcome, "stdout": out, "stderr": err, "effects": effects, "duration_us": dur})
        stable = json.dumps({k: results[0][k] for k in ("outcome", "stdout", "stderr", "effects")}, sort_keys=True) == \
            json.dumps({k: results[1][k] for k in ("outcome", "stdout", "stderr", "effects")}, sort_keys=True)
        emit("case", index=index, ref=case.get("ref"), origin=case.get("origin", "manual"), args=case.get("args", []),
             kwargs=case.get("kwargs", {}), stable=stable, **results[0])
    emit("done")


def bench(lang, req):
    _unit, argv = build(lang, req)
    iterations = max(1, min(int(req.get("iterations", 30)), 10000))
    emit("plan", total=len(req["cases"]), runtime=LANG_NAME)
    for case in req["cases"]:
        res, *_ = run_driver(argv, {"mode": "bench", "args": case.get("args", []), "iterations": iterations}, timeout=120)
        emit("case", ref=case.get("ref"), samples_ns=res.get("samples_ns", []), peak_memory_bytes=None)
    emit("done")


def main():
    req = json.loads(sys.stdin.read() or "{}")
    lang = load_lang()
    handlers = {"analyze": lambda: analyze(lang), "record": lambda: record(lang, req), "bench": lambda: bench(lang, req)}
    if req.get("command") not in handlers:
        raise SystemExit(f"unknown command {req.get('command')!r}")
    handlers[req["command"]]()


if __name__ == "__main__":
    main()
