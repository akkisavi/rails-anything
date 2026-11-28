"""Kotlin (JVM) support for the polyglot adapter.

Analysis: public top-level `fun` declarations (no generics, no extension receivers, no vararg).
Driver: all .kt files are compiled with kotlinc into `work/classes`; the generated Java `PpDriver`
(shared with lang_java.py) calls the facade class (`<File>Kt`) directly, decoding args by the
Kotlin parameter type mapped to its Java signature.
"""
import os
import re
import subprocess

from harness import match_brace, unit_record
from lang_java import JVM_FLAGS, blank, compile_driver, driver_source, runtime as java_runtime, source_files, split_top

EXTS = {".kt"}
THROW = r"\bthrow\b|\brequire\(|\bcheck\(|\berror\(|\brequireNotNull\(|\bcheckNotNull\("
FUN_RE = re.compile(r"^((?:(?:public|inline|tailrec|operator|infix)\s+)*)fun\s+(<[^>]*>\s*)?(\w+(?:<[^>]*>)?\.)?(\w+)\s*\(", re.M)
ARRAYS = {"IntArray": "Int", "LongArray": "Long", "DoubleArray": "Double", "FloatArray": "Float", "ShortArray": "Short",
          "ByteArray": "Byte", "BooleanArray": "Boolean", "CharArray": "Char"}
JAVA = {"Int": "int", "Long": "long", "Short": "short", "Byte": "byte", "Float": "float", "Double": "double",
        "Boolean": "boolean", "Char": "char", "String": "String"}
BOX = {"int": "Integer", "long": "Long", "short": "Short", "byte": "Byte", "float": "Float", "double": "Double",
       "boolean": "Boolean", "char": "Character", "String": "String"}


def runtime():
    return "kotlinc 1.3 on " + java_runtime()


def kt_annotation(t):
    """Declared type, with the primitive array classes spelled Array<X> so the harness generates lists for them."""
    t = t.strip()
    return f"Array<{ARRAYS[t.rstrip('?')]}>" if t.rstrip("?") in ARRAYS else t


def kt2java(t, boxed=False):
    t = re.sub(r"\s+", "", t)
    nullable = t.endswith("?")
    t = t.rstrip("?")
    if t in ARRAYS:
        return JAVA[ARRAYS[t]] + "[]"
    m = re.fullmatch(r"Array<(.+)>", t)
    if m:
        return kt2java(m.group(1), True) + "[]"
    m = re.fullmatch(r"(?:Mutable)?(?:List|Collection)<(.+)>", t)
    if m:
        return f"java.util.List<{kt2java(m.group(1), True)}>"
    if t in JAVA:
        return BOX[JAVA[t]] if boxed or nullable else JAVA[t]
    raise SystemExit(f"unsupported Kotlin parameter type {t!r}: only primitives, String, arrays and lists of those can be recorded")


def parse_params(raw, normalize=True):
    params = []
    for part in split_top(raw):
        part = re.sub(r"@\w+\s*", "", part)
        m = re.match(r"((?:vararg|noinline|crossinline)\s+)?(?:val\s+|var\s+)?(\w+)\s*:\s*(.+?)(?:\s*=\s*(.+))?$", part, re.S)
        if m:
            params.append({"name": m.group(2), "annotation": kt_annotation(m.group(3)) if normalize else m.group(3).strip(), "default": (m.group(4) or "").strip() or None,
                           "kind": "varargs" if m.group(1) else "positional"})
    return params


def paren_end(clean, open_index):
    depth = 0
    for i in range(open_index, len(clean)):
        depth += clean[i] == "("
        depth -= clean[i] == ")"
        if depth == 0:
            return i
    return len(clean) - 1


def expr_end(clean, start):
    """End of an expression body: first newline at bracket depth 0 followed by a line that is not indented."""
    depth = 0
    for i in range(start, len(clean)):
        c = clean[i]
        depth += c in "({["
        depth -= c in ")}]"
        if c == "\n" and depth <= 0 and not re.match(r"[ \t]+\S", clean[i + 1:i + 1 + 200]):
            return i - 1
    return len(clean) - 1


def analyze_file(rel, text):
    clean = blank(text)
    pkg = (re.search(r"^package\s+([\w.]+)", clean, re.M) or [None, ""])[1]
    module = pkg or os.path.splitext(os.path.basename(rel))[0]
    units = []
    for m in FUN_RE.finditer(clean):
        if m.group(2) or m.group(3):  # generic or extension functions are not recordable
            continue
        close = paren_end(clean, m.end() - 1)
        tail = re.match(r"\s*(?::\s*([^={\n]+?))?\s*([{=])", clean[close + 1:])
        if not tail:
            continue
        params = parse_params(text[m.end():close])
        if any(p["kind"] == "varargs" for p in params):
            continue
        body_at = close + 1 + tail.end() - 1
        end = match_brace(text, body_at) if tail.group(2) == "{" else expr_end(clean, body_at)
        units.append(unit_record(rel, module, m.group(4), m.start(), end, text, params,
                                 (tail.group(1) or "").strip() or None, THROW))
    return units


def stdlib():
    lib = os.path.join(os.path.dirname(os.path.dirname(os.path.realpath("/usr/bin/kotlinc"))), "lib")
    for name in ("kotlin-stdlib.jar", "kotlin-stdlib-minimal-for-test.jar"):
        if os.path.exists(os.path.join(lib, name)):
            return os.path.join(lib, name)
    raise SystemExit("kotlin-stdlib.jar not found next to kotlinc")


def prepare(src, rel, unit, work):
    text = open(os.path.join(src, rel), encoding="utf-8", errors="replace").read()
    pkg = re.search(r"^package\s+([\w.]+)", text, re.M)
    jvm_name = re.search(r'@file:JvmName\(\s*"(\w+)"\s*\)', text)
    stem = re.sub(r"\W", "_", os.path.splitext(os.path.basename(rel))[0])
    facade = jvm_name.group(1) if jvm_name else stem[:1].upper() + stem[1:] + "Kt"
    cls = (pkg.group(1) + "." if pkg else "") + facade
    args = ", ".join(f"a{i}" for i in range(len(unit["params"])))
    src_text = unit["source"]  # re-read the signature: unit annotations spell IntArray as Array<Int>
    declared = parse_params(src_text[src_text.index("(") + 1:paren_end(src_text, src_text.index("("))], normalize=False)
    driver = driver_source([kt2java(p["annotation"]) for p in declared], f"{cls}.{unit['name']}({args})",
                           unit["returns"] == "Unit", os.path.basename(rel))
    classes = os.path.join(work, "classes")
    os.makedirs(classes, exist_ok=True)
    lib = stdlib()
    subprocess.run(["kotlinc", "-nowarn", "-d", classes] + source_files(src, ".kt"), check=True, capture_output=True, cwd=work,
                   env=dict(os.environ, HOME=work, JAVA_OPTS="-Xmx512m -XX:+UseSerialGC -Xshare:off"))
    return compile_driver(work, driver, lib, [])
