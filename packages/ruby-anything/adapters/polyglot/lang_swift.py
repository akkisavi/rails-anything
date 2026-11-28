"""Swift support for the polyglot adapter.

Analysis: top-level `func` declarations (column 0). Parameter labels are kept so calls are generated correctly.
Driver: all sibling .swift files are compiled with a generated `main.swift` (swiftc -Onone) that decodes the JSON
args per declared type (Int/Int64/Double/Float/Bool/String and arrays of those), calls the function with `try`,
and maps a thrown Error to a raise outcome (type = the Error's type name, message = String(describing: error)).
Offline: only Foundation / stdlib. Value JSON is hand-encoded so Doubles stay floats (2.0 not 2).
"""
import os
import re
import subprocess

from harness import match_brace, unit_record

EXTS = {".swift"}
SKIP_DIRS = ("Tests",)
THROW = r"\bthrow\s"
FUNC_RE = re.compile(
    r"^(?:@\w+\s+)*(?:(?:public|internal|private|fileprivate|open|nonisolated)\s+)*func\s+([A-Za-z_]\w*)\s*(<[^>]*>)?\s*"
    r"\(([^)]*)\)\s*(throws|rethrows)?\s*(?:->\s*([^{\n]+?))?\s*\{", re.M)


def runtime():
    return subprocess.run(["swiftc", "--version"], capture_output=True, text=True).stdout.split("\n")[0].strip()


def imports(text):
    return sorted(set(re.findall(r"^import\s+(\w+)", text, re.M)))


def split_top(raw):
    parts, depth, cur = [], 0, ""
    for c in raw:
        depth += c in "[(<"
        depth -= c in "])>"
        if c == "," and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += c
    return parts + [cur] if cur.strip() else parts


def parse_params(raw):
    """-> list of {name, annotation, default, kind, label}; label is None for `_`."""
    params = []
    for part in split_top(raw):
        head, _, typ = part.partition(":")
        typ, _, default = typ.partition("=")
        names = head.split()
        label, name = (names[0], names[-1]) if names else ("", "")
        params.append({"name": name, "annotation": typ.strip(), "default": default.strip() or None,
                       "kind": "varargs" if typ.strip().endswith("...") else "positional",
                       "label": None if label == "_" else label})
    return params


def analyze_file(rel, text):
    if rel.endswith("Tests.swift") or os.path.basename(rel) in ("main.swift", "Package.swift"):
        return []
    module = os.path.splitext(os.path.basename(rel))[0]
    units = []
    for m in FUNC_RE.finditer(text):
        if m.group(2):  # generic functions are not recordable
            continue
        end = match_brace(text, m.end() - 1)
        params = [{k: v for k, v in p.items() if k != "label"} for p in parse_params(m.group(3))]
        units.append(unit_record(rel, module, m.group(1), m.start(), end, text, params, (m.group(5) or "").strip() or None, THROW))
    return units


def dec(typ, expr, depth=0):
    t = typ.strip()
    simple = {"Int": "ppInt({})", "Int64": "Int64(ppInt({}))", "Double": "ppDouble({})", "Float": "Float(ppDouble({}))",
              "Bool": "ppBool({})", "String": "ppString({})"}
    if t in simple:
        return "try " + simple[t].format(expr)
    if t.startswith("[") and t.endswith("]"):
        return f"try ppArray({expr}).map {{ e{depth} in {dec(t[1:-1], f'e{depth}', depth + 1)} }}"
    raise SystemExit(f"unsupported Swift parameter type {typ!r}")


DRIVER = r'''import Foundation

struct PPDecodeError: Error { let message: String }

func ppDouble(_ v: Any) throws -> Double {
    if let d = v as? [String: Any], let s = d["$float"] as? String {
        switch s {
        case "nan": return Double.nan
        case "inf": return Double.infinity
        case "-inf": return -Double.infinity
        case "-0.0": return Double(sign: .minus, exponent: 0, significand: 0)
        default:
            if let f = Double(s) { return f }
            throw PPDecodeError(message: "bad $float \(s)")
        }
    }
    if let d = v as? Double { return d }
    if let i = v as? Int { return Double(i) }
    throw PPDecodeError(message: "cannot use \(v) as Double")
}

func ppInt(_ v: Any) throws -> Int {
    if let i = v as? Int { return i }
    if let d = v as? Double, d == d.rounded(), abs(d) < 9.2e18 { return Int(d) }
    throw PPDecodeError(message: "cannot use \(v) as Int")
}

func ppBool(_ v: Any) throws -> Bool {
    if let b = v as? Bool { return b }
    throw PPDecodeError(message: "cannot use \(v) as Bool")
}

func ppString(_ v: Any) throws -> String {
    if let s = v as? String { return s }
    throw PPDecodeError(message: "cannot use \(v) as String")
}

func ppArray(_ v: Any) throws -> [Any] {
    if let a = v as? [Any] { return a }
    throw PPDecodeError(message: "cannot use \(v) as Array")
}

// Foundation's JSONSerialization does not round numbers exactly, so args are parsed here (Double(String) is exact).
struct PPParser {
    let s: [UInt8]
    var i = 0

    mutating func ws() {
        while i < s.count, s[i] == 32 || s[i] == 10 || s[i] == 13 || s[i] == 9 { i += 1 }
    }

    mutating func expect(_ c: Character) throws {
        ws()
        guard i < s.count, s[i] == c.asciiValue! else { throw PPDecodeError(message: "bad JSON, expected \(c)") }
        i += 1
    }

    mutating func value() throws -> Any {
        ws()
        guard i < s.count else { throw PPDecodeError(message: "bad JSON: unexpected end") }
        switch s[i] {
        case UInt8(ascii: "{"):
            i += 1
            var d: [String: Any] = [:]
            ws()
            if i < s.count, s[i] == UInt8(ascii: "}") { i += 1; return d }
            while true {
                ws()
                let k = try string()
                try expect(":")
                d[k] = try value()
                ws()
                if i < s.count, s[i] == UInt8(ascii: ",") { i += 1; continue }
                try expect("}")
                return d
            }
        case UInt8(ascii: "["):
            i += 1
            var a: [Any] = []
            ws()
            if i < s.count, s[i] == UInt8(ascii: "]") { i += 1; return a }
            while true {
                a.append(try value())
                ws()
                if i < s.count, s[i] == UInt8(ascii: ",") { i += 1; continue }
                try expect("]")
                return a
            }
        case UInt8(ascii: "\""): return try string()
        case UInt8(ascii: "t"): i += 4; return true
        case UInt8(ascii: "f"): i += 5; return false
        case UInt8(ascii: "n"): i += 4; return NSNull()
        default:
            let start = i
            while i < s.count, "+-0123456789.eE".utf8.contains(s[i]) { i += 1 }
            let text = String(decoding: s[start..<i], as: UTF8.self)
            if let n = Int(text) { return n }
            if let d = Double(text) { return d }
            throw PPDecodeError(message: "bad JSON number \(text)")
        }
    }

    mutating func hex4() throws -> UInt32 {
        guard i + 4 <= s.count, let h = UInt32(String(decoding: s[i..<i + 4], as: UTF8.self), radix: 16) else {
            throw PPDecodeError(message: "bad JSON unicode escape")
        }
        i += 4
        return h
    }

    mutating func string() throws -> String {
        guard i < s.count, s[i] == UInt8(ascii: "\"") else { throw PPDecodeError(message: "bad JSON string") }
        i += 1
        var out: [UInt8] = []
        while i < s.count, s[i] != UInt8(ascii: "\"") {
            if s[i] != UInt8(ascii: "\\") { out.append(s[i]); i += 1; continue }
            i += 1
            guard i < s.count else { break }
            let c = s[i]
            i += 1
            switch c {
            case UInt8(ascii: "n"): out.append(10)
            case UInt8(ascii: "t"): out.append(9)
            case UInt8(ascii: "r"): out.append(13)
            case UInt8(ascii: "b"): out.append(8)
            case UInt8(ascii: "f"): out.append(12)
            case UInt8(ascii: "u"):
                var cp = try hex4()
                if cp >= 0xD800 && cp < 0xDC00, i + 6 <= s.count, s[i] == UInt8(ascii: "\\") {
                    i += 2
                    cp = 0x10000 + ((cp - 0xD800) << 10) + (try hex4() - 0xDC00)
                }
                out += Array(String(Unicode.Scalar(cp) ?? "\u{FFFD}").utf8)
            default: out.append(c)
            }
        }
        i += 1
        return String(decoding: out, as: UTF8.self)
    }
}

func ppQuote(_ s: String) -> String {
    var out = "\""
    for u in s.unicodeScalars {
        switch u {
        case "\"": out += "\\\""
        case "\\": out += "\\\\"
        case "\n": out += "\\n"
        case "\r": out += "\\r"
        case "\t": out += "\\t"
        default:
            if u.value < 0x20 { out += String(format: "\\u%04x", u.value) } else { out.unicodeScalars.append(u) }
        }
    }
    return out + "\""
}

func ppDbl(_ d: Double) -> String {
    if d.isNaN { return "{\"$float\":\"nan\"}" }
    if d.isInfinite { return d > 0 ? "{\"$float\":\"inf\"}" : "{\"$float\":\"-inf\"}" }
    if d == 0 && d.sign == .minus { return "{\"$float\":\"-0.0\"}" }
    if d == d.rounded() && abs(d) > 9007199254740992 { return "{\"$float\":\"\(d)\"}" }  // like the Go adapter
    return "\(d)"
}

func ppEnc(_ v: Any) -> String {
    switch v {
    case let b as Bool: return b ? "true" : "false"
    case let i as any BinaryInteger: return "\(i)"
    case let d as Double: return ppDbl(d)
    case let f as Float: return f.isFinite ? "\(f)" : ppDbl(Double(f))
    case let s as String: return ppQuote(s)
    case let a as [Any]: return "[" + a.map(ppEnc).joined(separator: ",") + "]"
    case is NSNull: return "null"
    default: return ppQuote(String(describing: v))
    }
}

func ppRaise(_ type: String, _ message: String) -> String {
    return "{\"kind\":\"raise\",\"type\":" + ppQuote(type) + ",\"message\":" + ppQuote(message) + "}"
}

func ppInvoke(_ args: [Any]) throws -> Any {
    func arg(_ i: Int) throws -> Any {
        if i < args.count { return args[i] }
        throw PPDecodeError(message: "missing argument \(i)")
    }
__DECODE__
__CALL__
}

func ppOutcome(_ args: [Any]) -> String {
    do {
        let r = try ppInvoke(args)
        return "{\"kind\":\"return\",\"value\":" + ppEnc(r) + "}"
    } catch let e as PPDecodeError {
        return ppRaise("TypeError", e.message)
    } catch {
        return ppRaise(String(describing: type(of: error)), String(describing: error))
    }
}

setvbuf(stdout, nil, _IOLBF, 0)
let ppInput = FileHandle.standardInput.readDataToEndOfFile()
var ppParser = PPParser(s: [UInt8](ppInput))
let ppReq = (try? ppParser.value()) as? [String: Any] ?? [:]
let ppArgs = ppReq["args"] as? [Any] ?? []
let ppOut: String
if (ppReq["mode"] as? String) == "bench" {
    let n = max((ppReq["iterations"] as? Int) ?? 1, 1)
    var samples: [String] = []
    for _ in 0..<n {
        let t0 = DispatchTime.now().uptimeNanoseconds
        _ = try? ppInvoke(ppArgs)
        samples.append(String(DispatchTime.now().uptimeNanoseconds - t0))
    }
    ppOut = "{\"samples_ns\":[" + samples.joined(separator: ",") + "]}"
} else {
    ppOut = "{\"outcome\":" + ppOutcome(ppArgs) + "}"
}
fflush(stdout)
if let path = ProcessInfo.processInfo.environment["PP_RESULT"] {
    try? ppOut.write(toFile: path, atomically: false, encoding: .utf8)
}
'''


def prepare(src, rel, unit, work):
    if unit["kind"] != "function":
        raise SystemExit("only top-level Swift functions can be recorded")
    pkg_dir = os.path.join(src, os.path.dirname(rel))
    sig = FUNC_RE.search(unit["source"])
    decode, args = [], []
    for i, p in enumerate(parse_params(sig.group(3))):
        if p["kind"] != "positional":
            raise SystemExit("variadic Swift parameters are not supported")
        decode.append(f"    let a{i}: {p['annotation']} = {dec(p['annotation'], f'(arg({i}))')}")
        args.append(f"{p['label'] + ': ' if p['label'] else ''}a{i}")
    call = f"{unit['name']}({', '.join(args)})"
    is_void = not sig.group(5) or sig.group(5).strip() in ("Void", "()")
    body = f"    try {call}\n    return NSNull()" if is_void else f"    return try {call}"
    files = []
    for name in sorted(os.listdir(pkg_dir)):  # `private` would hide functions from the driver file
        if name.endswith(".swift") and name not in ("main.swift", "Package.swift") and not name.endswith("Tests.swift"):
            p = os.path.join(pkg_dir, name)
            code = re.sub(r"^(?:private|fileprivate)\s+", "", open(p, encoding="utf-8").read(), flags=re.M)
            open(p, "w", encoding="utf-8").write(code)
            files.append(name)
    open(os.path.join(pkg_dir, "main.swift"), "w", encoding="utf-8").write(
        DRIVER.replace("__DECODE__", "\n".join(decode)).replace("__CALL__", body))
    out = os.path.join(work, "ppdrv")
    env = dict(os.environ, HOME=work, TMPDIR=work)
    subprocess.run(["swiftc", "-Onone", "-module-cache-path", os.path.join(work, "mc"), "-o", out, *files, "main.swift"],
                   cwd=pkg_dir, env=env, check=True, capture_output=True)
    return [out]
