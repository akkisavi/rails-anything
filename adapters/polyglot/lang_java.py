"""Java support for the polyglot adapter (lang_kotlin.py reuses the driver generator below).

Analysis: methods of top-level classes. `public static` methods are recordable functions; other
non-private methods are listed with owner=<class> (kind=method, not recordable).
Driver: all .java files of the target are compiled with javac into `work/classes` together with a
generated `PpDriver` (default package) that carries a tiny JSON parser/encoder, decodes args by
declared parameter type, calls the method directly and maps Throwable to a raise outcome.
Spring Boot / Maven / Gradle projects: only the target file and the project files it references
(transitively) are compiled, test sources are skipped, and dependency jars found in the project
(target/dependency, build/dependency, lib, libs) go on the classpath. Without jars, framework
imports and annotations (@Service, @Autowired, @Transactional, ...) are blanked in the /tmp copy
(offsets and line numbers kept), so plain business logic inside Spring classes still compiles.
Public methods of classes with no instance fields and no constructor arguments (typical
stateless @Service/@Component helpers) are recorded via `new Cls().method(...)`.
"""
import os
import re
import subprocess

from harness import match_brace, unit_record

EXTS = {".java"}
THROW = r"\bthrow\b"
JVM_FLAGS = ["-Xshare:off", "-Xmx512m", "-XX:+UseSerialGC", "-XX:-UsePerfData"]
JAVAC_FLAGS = ["-J-Xmx512m", "-J-XX:+UseSerialGC", "-J-Xshare:off", "-encoding", "UTF-8", "-proc:none", "-nowarn", "-Xlint:none"]
KEYWORDS = {"if", "else", "for", "while", "switch", "catch", "return", "new", "throw", "synchronized", "do", "try", "case"}


def runtime():
    err = subprocess.run(["java", "-version"], capture_output=True, text=True).stderr
    return err.split("\n")[0].replace('"', "").strip() or "java"


def blank(text):
    """Copy of text with comment and string/char contents replaced by spaces (same offsets and newlines)."""
    out, i, n = list(text), 0, len(text)

    def wipe(a, b):
        for k in range(a, min(b, n)):
            if out[k] != "\n":
                out[k] = " "
    while i < n:
        if text.startswith("//", i):
            j = text.find("\n", i)
            j = n if j < 0 else j
            wipe(i, j)
            i = j
        elif text.startswith("/*", i):
            j = text.find("*/", i + 2)
            j = n if j < 0 else j + 2
            wipe(i, j)
            i = j
        elif text.startswith('"""', i):
            j = text.find('"""', i + 3)
            j = n if j < 0 else j
            wipe(i + 3, j)
            i = j + 3
        elif text[i] in "\"'":
            q, j = text[i], i + 1
            while j < n and text[j] != q and text[j] != "\n":
                j += 2 if text[j] == "\\" else 1
            wipe(i + 1, j)
            i = j + 1
        else:
            i += 1
    return "".join(out)


def split_top(raw, sep=","):
    parts, depth, cur = [], 0, ""
    for c in raw:
        depth += c in "<(["
        depth -= c in ">)]"
        if c == sep and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += c
    return [p.strip() for p in parts + [cur] if p.strip()]


def parse_params(raw):
    params = []
    for part in split_top(raw):
        part = re.sub(r"@\w+(\([^)]*\))?\s*", "", part)
        part = re.sub(r"\bfinal\s+", "", part).strip()
        m = re.match(r"(.+?)\s+(\w+)$", part, re.S)
        if not m:
            continue
        typ = re.sub(r"\s+", " ", m.group(1)).strip()
        params.append({"name": m.group(2), "annotation": typ, "default": None,
                       "kind": "varargs" if typ.endswith("...") else "positional"})
    return params


METH_RE = re.compile(r"((?:@\w+(?:\([^)]*\))?\s+)*)((?:(?:public|protected|private|static|final|synchronized|abstract|native|strictfp|default)\s+)*)"
                     r"(<[^>]*>\s*)?([\w.]+(?:<[^;{}()]*?>)?(?:\s*\[\s*\])*)\s+(\w+)\s*\(([^()]*)\)\s*(?:throws\s+[\w.,\s]+)?\{")
CLASS_RE = re.compile(r"\b(?:class|interface|enum|record)\s+(\w+)[^{;]*\{")


def analyze_file(rel, text):
    clean = blank(text)
    units = []
    for cm in CLASS_RE.finditer(clean):
        # only top-level classes: brace depth 0 before the keyword
        if clean.count("{", 0, cm.start()) != clean.count("}", 0, cm.start()):
            continue
        cls, body_open = cm.group(1), cm.end() - 1
        body_end = match_brace(text, body_open)
        body = clean[body_open + 1:body_end]
        newable = constructible(cm.group(0), body, cls)
        for m in METH_RE.finditer(body):
            mods = m.group(2).split()
            if m.group(5) in KEYWORDS or m.group(3) or "private" in mods:
                continue  # control flow, generic methods, private methods
            if body.count("{", 0, m.start()) != body.count("}", 0, m.start()):
                continue  # not directly inside the class body
            params = parse_params(m.group(6))
            if any(p["kind"] == "varargs" for p in params):
                continue
            open_brace = body_open + 1 + m.end() - 1
            static = "static" in mods
            instance = not static and newable and "public" in mods and "abstract" not in mods
            unit = unit_record(rel, cls, m.group(5), body_open + 1 + m.start(), match_brace(text, open_brace), text,
                               params, re.sub(r"\s+", "", m.group(4)), THROW,
                               owner=None if static or instance else cls)
            if instance:
                unit["instance"] = True
            units.append(unit)
    return units


def constructible(decl, body, cls):
    """Plain class, no instance fields, only a no-arg (or implicit) public constructor."""
    if not re.search(r"\bclass\b", decl) or re.search(r"\babstract\b", decl):
        return False
    depth, top = 0, []
    for c in body:  # text directly inside the class body
        if c == "{":
            depth += 1
            top.append(";")
        elif c == "}":
            depth -= 1
        elif depth == 0:
            top.append(c)
    for stmt in "".join(top).split(";"):
        stmt = re.sub(r"@\w+(\([^)]*\))?", "", stmt).strip()
        head = stmt.split("=", 1)[0]
        if "(" in head or not head or re.search(r"\bstatic\b", head):
            continue
        if re.fullmatch(r"((public|protected|private|final|transient|volatile)\s+)*[\w.<>,\[\]?\s]+\s+\w+\s*", head):
            return False  # instance field (e.g. an injected repository)
    for ctor in re.finditer(r"((?:public|protected|private)\s+)?\b" + cls + r"\s*\(([^()]*)\)\s*(?:throws[^{]*)?\{", body):
        if ctor.group(2).strip() or (ctor.group(1) or "").strip() != "public":
            return False
    return True


# ------------------------------------------------------------------ generated driver (shared with Kotlin)
PRIMS = {"int": "ppInt({x})", "long": "ppLong({x})", "short": "(short)ppInt({x})", "byte": "(byte)ppInt({x})",
         "float": "(float)ppDouble({x})", "double": "ppDouble({x})", "boolean": "ppBool({x})", "char": "ppChar({x})"}
BOXES = {"Integer": "int", "Long": "long", "Short": "short", "Byte": "byte", "Float": "float", "Double": "double",
         "Boolean": "boolean", "Character": "char"}


def dec(t, x, helpers):
    """Java expression decoding the parsed-JSON Object expression `x` into declared type `t`."""
    t = re.sub(r"\s+", "", t).replace("java.lang.", "")
    if t in PRIMS:
        return PRIMS[t].format(x=x)
    if t in BOXES:
        return f"({x}==null?null:({t})({PRIMS[BOXES[t]].format(x=x)}))"
    if t == "String":
        return f"ppStr({x})"
    if t in helpers:
        return f"{helpers[t][0]}({x})"
    if t.endswith("[]"):
        elem = t[:-2]
        inner = dec(elem, "l.get(i)", helpers)
        base, dims = elem.split("[]")[0], "[]" * elem.count("[]")
        name = f"d{len(helpers)}"
        helpers[t] = (name, f"static {t} {name}(Object o){{ if(o==null) return null; List<Object> l=ppList(o); "
                            f"{t} r=new {base}[l.size()]{dims}; for(int i=0;i<r.length;i++) r[i]={inner}; return r; }}")
        return f"{name}({x})"
    m = re.fullmatch(r"(?:java\.util\.)?(List|ArrayList|Collection)<(.+)>", t)
    if m:
        elem = m.group(2)
        inner = dec(elem, "e", helpers)
        name = f"d{len(helpers)}"
        helpers[t] = (name, f"static {t} {name}(Object o){{ if(o==null) return null; {t} r=new java.util.ArrayList<{elem}>(); "
                            f"for(Object e: ppList(o)) r.add({inner}); return r; }}")
        return f"{name}({x})"
    raise SystemExit(f"unsupported parameter type {t!r}: only primitives, boxed types, String, arrays and lists of those can be recorded")


DRIVER = r'''import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

@SuppressWarnings("unchecked")
public class PpDriver {
    static String S; static int P;
    static void ws() { while (P < S.length() && Character.isWhitespace(S.charAt(P))) P++; }
    static Object parse() {
        ws(); char c = S.charAt(P);
        if (c == '{') {
            P++; Map<String, Object> m = new LinkedHashMap<>(); ws();
            if (S.charAt(P) == '}') { P++; return m; }
            while (true) { ws(); String k = (String) parse(); ws(); P++; m.put(k, parse()); ws(); if (S.charAt(P++) == '}') return m; }
        }
        if (c == '[') {
            P++; List<Object> l = new ArrayList<>(); ws();
            if (S.charAt(P) == ']') { P++; return l; }
            while (true) { l.add(parse()); ws(); if (S.charAt(P++) == ']') return l; }
        }
        if (c == '"') {
            P++; StringBuilder b = new StringBuilder();
            while (true) {
                char d = S.charAt(P++);
                if (d == '"') return b.toString();
                if (d != '\\') { b.append(d); continue; }
                char e = S.charAt(P++);
                switch (e) {
                    case 'n': b.append('\n'); break;
                    case 't': b.append('\t'); break;
                    case 'r': b.append('\r'); break;
                    case 'b': b.append('\b'); break;
                    case 'f': b.append('\f'); break;
                    case 'u': b.append((char) Integer.parseInt(S.substring(P, P + 4), 16)); P += 4; break;
                    default: b.append(e);
                }
            }
        }
        if (S.startsWith("true", P)) { P += 4; return Boolean.TRUE; }
        if (S.startsWith("false", P)) { P += 5; return Boolean.FALSE; }
        if (S.startsWith("null", P)) { P += 4; return null; }
        int st = P;
        while (P < S.length() && "+-0123456789.eE".indexOf(S.charAt(P)) >= 0) P++;
        String n = S.substring(st, P);
        if (n.matches("-?\\d+")) { try { return Long.parseLong(n); } catch (NumberFormatException e) { return Double.parseDouble(n); } }
        return Double.parseDouble(n);
    }

    static int ppInt(Object o) { if (o instanceof Number) return ((Number) o).intValue(); throw new ClassCastException("expected int, got " + o); }
    static long ppLong(Object o) { if (o instanceof Number) return ((Number) o).longValue(); throw new ClassCastException("expected long, got " + o); }
    static boolean ppBool(Object o) { if (o instanceof Boolean) return (Boolean) o; throw new ClassCastException("expected boolean, got " + o); }
    static char ppChar(Object o) { if (o instanceof String && ((String) o).length() == 1) return ((String) o).charAt(0); throw new ClassCastException("expected char, got " + o); }
    static String ppStr(Object o) { if (o == null || o instanceof String) return (String) o; throw new ClassCastException("expected String, got " + o); }
    static List<Object> ppList(Object o) { if (o instanceof List) return (List<Object>) o; throw new ClassCastException("expected array, got " + o); }
    static double ppDouble(Object o) {
        if (o instanceof Number) return ((Number) o).doubleValue();
        if (o instanceof Map && ((Map<String, Object>) o).get("$float") instanceof String) {
            String s = (String) ((Map<String, Object>) o).get("$float");
            switch (s) {
                case "nan": return Double.NaN;
                case "inf": return Double.POSITIVE_INFINITY;
                case "-inf": return Double.NEGATIVE_INFINITY;
                case "-0.0": return -0.0;
                default: return Double.parseDouble(s);
            }
        }
        throw new ClassCastException("expected double, got " + o);
    }

    static void quote(String s, StringBuilder b) {
        b.append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"') b.append("\\\"");
            else if (c == '\\') b.append("\\\\");
            else if (c == '\n') b.append("\\n");
            else if (c == '\r') b.append("\\r");
            else if (c == '\t') b.append("\\t");
            else if (c < 0x20) b.append(String.format("\\u%04x", (int) c));
            else b.append(c);
        }
        b.append('"');
    }
    static void enc(Object v, StringBuilder b) {
        if (v == null) { b.append("null"); }
        else if (v instanceof Double || v instanceof Float) {
            double d = v instanceof Float ? Double.parseDouble(v.toString()) : (Double) v;
            if (Double.isNaN(d)) b.append("{\"$float\":\"nan\"}");
            else if (Double.isInfinite(d)) b.append(d > 0 ? "{\"$float\":\"inf\"}" : "{\"$float\":\"-inf\"}");
            else if (d == 0 && 1 / d < 0) b.append("{\"$float\":\"-0.0\"}");
            else if (d == Math.rint(d) && Math.abs(d) > 9007199254740992.0) b.append("{\"$float\":\"").append(Double.toString(d)).append("\"}");
            else b.append(Double.toString(d));
        }
        else if (v instanceof Number || v instanceof Boolean) b.append(v.toString());
        else if (v instanceof String || v instanceof Character) quote(v.toString(), b);
        else if (v instanceof Map) {
            b.append('{'); boolean first = true;
            for (Map.Entry<?, ?> e : ((Map<?, ?>) v).entrySet()) { if (!first) b.append(','); first = false; quote(String.valueOf(e.getKey()), b); b.append(':'); enc(e.getValue(), b); }
            b.append('}');
        }
        else if (v instanceof Collection) {
            b.append('['); boolean first = true;
            for (Object o : (Collection<?>) v) { if (!first) b.append(','); first = false; enc(o, b); }
            b.append(']');
        }
        else if (v.getClass().isArray()) {
            b.append('['); int n = java.lang.reflect.Array.getLength(v);
            for (int i = 0; i < n; i++) { if (i > 0) b.append(','); enc(java.lang.reflect.Array.get(v, i), b); }
            b.append(']');
        }
        else quote(v.toString(), b);
    }

    static final String FILE = "__FILE__";
__HELPERS__
__FIELDS__
    static Object call() throws Throwable {
__CALL__
    }

    static Map<String, Object> raise(String type, String msg, int line) {
        Map<String, Object> o = new LinkedHashMap<>();
        o.put("kind", "raise"); o.put("type", type); o.put("message", msg == null ? "" : msg);
        if (line > 0) o.put("raise_line", line);
        return o;
    }
    static Map<String, Object> run() {
        try {
            Map<String, Object> o = new LinkedHashMap<>();
            o.put("kind", "return"); o.put("value", call());
            return o;
        } catch (Throwable t) {
            int line = 0;
            for (StackTraceElement f : t.getStackTrace()) { if (FILE.equals(f.getFileName())) { line = f.getLineNumber(); break; } }
            return raise(t.getClass().getSimpleName(), t.getMessage(), line);
        }
    }
    static void write(Object v) throws IOException {
        StringBuilder b = new StringBuilder(); enc(v, b);
        Files.write(Paths.get(System.getenv("PP_RESULT")), b.toString().getBytes(StandardCharsets.UTF_8));
    }

    public static void main(String[] argv) throws Exception {
        S = new String(System.in.readAllBytes(), StandardCharsets.UTF_8); P = 0;
        Map<String, Object> req = (Map<String, Object>) parse();
        List<Object> args = (List<Object>) req.get("args");
        try {
__DECODE__
        } catch (Throwable t) {
            Map<String, Object> o = new LinkedHashMap<>(); o.put("outcome", raise("TypeError", String.valueOf(t.getMessage()), 0));
            write(o); return;
        }
        Map<String, Object> out = new LinkedHashMap<>();
        if ("bench".equals(req.get("mode"))) {
            int n = ((Number) req.get("iterations")).intValue(); List<Object> samples = new ArrayList<>();
            for (int i = 0; i < n; i++) { long t0 = System.nanoTime(); run(); samples.add(System.nanoTime() - t0); }
            out.put("samples_ns", samples);
        } else out.put("outcome", run());
        write(out);
        System.out.flush(); System.err.flush();
        System.exit(0);
    }
}
'''


def driver_source(jtypes, call, void, file_name):
    helpers = {}
    decode = [f"a{i} = {dec(t, f'(args.size() > {i} ? args.get({i}) : null)', helpers)};" for i, t in enumerate(jtypes)]
    fields = [f"    static {t} a{i};" for i, t in enumerate(jtypes)]
    body = f"        {call};\n        return null;" if void else f"        return {call};"
    return DRIVER.replace("__HELPERS__", "\n".join("    " + h[1] for h in helpers.values())) \
                 .replace("__FIELDS__", "\n".join(fields)).replace("__DECODE__", "\n".join("            " + d for d in decode)) \
                 .replace("__CALL__", body).replace("__FILE__", file_name)


def source_files(root, ext):
    out = []
    for base, dirs, names in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in {".git", "build", "target", "out", "bin", "node_modules"}
                         and not d.startswith(".") and not (d == "test" and os.path.basename(base) == "src"))
        out += [os.path.join(base, n) for n in sorted(names) if n.endswith(ext) and not re.search(r"Tests?\.(java|kt)$", n)]
    return out


JDK_JAVAX = ("javax.crypto", "javax.net", "javax.security", "javax.xml", "javax.naming", "javax.sql", "javax.script",
             "javax.management", "javax.annotation.processing", "javax.lang", "javax.tools", "javax.imageio", "javax.sound")
JDK_ANNOTATIONS = {"Override", "Deprecated", "SuppressWarnings", "FunctionalInterface", "SafeVarargs"}
JAR_DIRS = ("target/dependency", "build/dependency", "lib", "libs")


def project_jars(src):
    jars = []
    for d in JAR_DIRS:
        base = os.path.join(src, d)
        if os.path.isdir(base):
            jars += sorted(os.path.join(base, n) for n in os.listdir(base) if n.endswith(".jar"))
    return os.pathsep.join(jars)


def top_types(clean):
    found = {m.group(1) for m in CLASS_RE.finditer(clean)
             if clean.count("{", 0, m.start()) == clean.count("}", 0, m.start())}
    return found | set(re.findall(r"@interface\s+(\w+)", clean))


def closure(files, target):
    """target plus the project files it references by type name, transitively."""
    clean = {f: blank(open(f, encoding="utf-8", errors="replace").read()) for f in files}
    owner = {}
    for f, c in clean.items():
        for t in top_types(c) | {os.path.splitext(os.path.basename(f))[0]}:
            owner.setdefault(t, set()).add(f)
    seen, todo = set(), [target]
    while todo:
        f = todo.pop()
        if f in seen or f not in clean:
            continue
        seen.add(f)
        for tok in set(re.findall(r"\b[A-Z]\w*\b", clean[f])):
            todo += owner.get(tok, ())
    return sorted(seen)


def strip_framework(text, project_pkgs, project_types):
    """Blank imports and annotations the JDK can't resolve (offsets and newlines preserved)."""
    clean, out = blank(text), list(text)

    def wipe(a, b):
        for k in range(a, b):
            if out[k] != "\n":
                out[k] = " "
    for m in re.finditer(r"^[ \t]*import\s+(static\s+)?([\w.]+?)(\.\*)?\s*;", clean, re.M):
        name = m.group(2)
        pkg = name if m.group(3) else name.rsplit(".", 1)[0]
        if m.group(1) and not m.group(3):
            pkg = pkg.rsplit(".", 1)[0]
        if name.startswith("java.") or name.startswith(JDK_JAVAX) or pkg in project_pkgs \
                or any(pkg.startswith(p + ".") for p in project_pkgs):
            continue
        wipe(m.start(), m.end())
    for m in re.finditer(r"@(?!interface\b)([\w.]+)", clean):
        simple = m.group(1).rsplit(".", 1)[-1]
        if simple in JDK_ANNOTATIONS or simple in project_types:
            continue
        end = m.end()
        rest = re.match(r"\s*\(", clean[end:])
        if rest:
            depth, j = 0, end + rest.end() - 1
            while j < len(clean):
                depth += clean[j] == "("
                depth -= clean[j] == ")"
                j += 1
                if depth == 0:
                    break
            end = j
        wipe(m.start(), end)
    return "".join(out)


def stage_sources(src, rel, work):
    """(files to compile, classpath). Without dependency jars the files are rewritten into work/srcs."""
    needed = closure([os.path.normpath(f) for f in source_files(src, ".java")], os.path.normpath(os.path.join(src, rel)))
    jars = project_jars(src)
    if jars:
        return needed, jars
    texts = {f: open(f, encoding="utf-8", errors="replace").read() for f in needed}
    pkgs = set()
    for t in texts.values():
        m = re.search(r"^\s*package\s+([\w.]+)\s*;", blank(t), re.M)
        if m:
            pkgs.add(m.group(1))
    types = {t for x in texts.values() for t in top_types(blank(x))}
    out = []
    for i, (f, t) in enumerate(texts.items()):
        d = os.path.join(work, "srcs", str(i))
        os.makedirs(d, exist_ok=True)
        path = os.path.join(d, os.path.basename(f))
        open(path, "w", encoding="utf-8").write(strip_framework(t, pkgs, types))
        out.append(path)
    return out, ""


def compile_driver(work, driver, classpath, java_files):
    """javac the generated driver (plus java_files) into work/classes; return the java argv."""
    os.makedirs(os.path.join(work, "drv"), exist_ok=True)
    path = os.path.join(work, "drv", "PpDriver.java")
    open(path, "w", encoding="utf-8").write(driver)
    classes = os.path.join(work, "classes")
    os.makedirs(classes, exist_ok=True)
    cp = ["-cp", os.pathsep.join(x for x in (classes, classpath) if x)]
    done = subprocess.run(["javac"] + JAVAC_FLAGS + cp + ["-d", classes] + java_files + [path],
                          capture_output=True, text=True, cwd=work, env=dict(os.environ, HOME=work))
    if done.returncode:
        raise SystemExit("javac failed. Framework types used outside annotations need their jars in "
                         "target/dependency (mvn dependency:copy-dependencies):\n" + (done.stderr or done.stdout)[-1500:])
    return ["java"] + JVM_FLAGS + ["-cp", os.pathsep.join(x for x in (classes, classpath) if x), "PpDriver"]


def prepare(src, rel, unit, work):
    header = re.sub(r"@[\w.]+(\s*\([^)]*\))?", "", blank(unit["source"])).split("(", 1)[0]
    instance = unit.get("instance")
    if unit["kind"] != "function" or not re.search(r"\bpublic\b", header) \
            or not (instance or re.search(r"\bstatic\b", header)):
        raise SystemExit("only public static methods, or public methods of stateless classes, can be recorded")
    text = open(os.path.join(src, rel), encoding="utf-8", errors="replace").read()
    pkg = re.search(r"^\s*package\s+([\w.]+)\s*;", text, re.M)
    cls = (pkg.group(1) + "." if pkg else "") + unit["module"]
    args = ", ".join(f"a{i}" for i in range(len(unit["params"])))
    target = f"new {cls}()" if instance else cls
    driver = driver_source([p["annotation"] for p in unit["params"]], f"{target}.{unit['name']}({args})",
                           unit["returns"] == "void", os.path.basename(rel))
    files, classpath = stage_sources(src, rel, work)
    return compile_driver(work, driver, classpath, files)
