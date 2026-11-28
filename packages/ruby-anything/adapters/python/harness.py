"""PortPilot Python adapter.

Runs INSIDE the sandbox only. Reads one JSON request on stdin and writes JSON lines
on stdout, one event per line: {"event": "log" | "case" | "unit" | "file" | "done", ...}.

Commands:
  analyze  - static analysis with `ast` (never imports the target code)
  record   - call a function for each case (twice) and capture its behaviour
  bench    - time each case over N iterations inside this process
"""
import ast
import base64
import contextlib
import hashlib
import importlib.util
import inspect
import io
import json
import math
import os
import random
import sys
import tempfile
import time
import tracemalloc

SRC = os.environ.get("PORTPILOT_SRC", "/work/src")
REAL_STDOUT = sys.stdout


def emit(event, **data):
    data["event"] = event
    REAL_STDOUT.write(json.dumps(data, ensure_ascii=False, allow_nan=False) + "\n")
    REAL_STDOUT.flush()


# ---------------------------------------------------------------- value codec

def encode(value):
    if value is None or isinstance(value, (bool, str)):
        return value
    if isinstance(value, int):
        return value
    if isinstance(value, float):
        if math.isnan(value):
            return {"$float": "nan"}
        if math.isinf(value):
            return {"$float": "inf" if value > 0 else "-inf"}
        if value == 0.0 and math.copysign(1.0, value) < 0:
            return {"$float": "-0.0"}
        return value
    if isinstance(value, (list, tuple)):
        return [encode(v) for v in value]
    if isinstance(value, dict):
        return {str(k): encode(v) for k, v in value.items()}
    if isinstance(value, (bytes, bytearray)):
        return {"$bytes": base64.b64encode(bytes(value)).decode()}
    if isinstance(value, (set, frozenset)):
        items = [encode(v) for v in value]
        return {"$set": sorted(items, key=lambda v: json.dumps(v, sort_keys=True))}
    return {"$repr": repr(value)[:200]}


def decode(value):
    if isinstance(value, list):
        return [decode(v) for v in value]
    if isinstance(value, dict):
        if "$float" in value:
            special = {"nan": math.nan, "inf": math.inf, "-inf": -math.inf, "-0.0": -0.0}
            return special[value["$float"]] if value["$float"] in special else float(value["$float"])
        if "$bytes" in value:
            return base64.b64decode(value["$bytes"])
        if "$set" in value:
            return set(decode(v) for v in value["$set"])
        return {k: decode(v) for k, v in value.items()}
    return value


# ---------------------------------------------------------------- analyze

SIDE_EFFECT_RULES = {
    "filesystem": {"open", "os.remove", "os.unlink", "os.makedirs", "os.mkdir", "os.rename", "shutil.rmtree",
                   "shutil.copy", "shutil.move", "write_text", "write_bytes", "unlink", "mkdir"},
    "network": {"urllib.request.urlopen", "urlopen", "requests.get", "requests.post", "requests.request",
                "socket.socket", "socket.create_connection", "http.client.HTTPConnection", "httpx.get", "httpx.post"},
    "database": {"sqlite3.connect", "psycopg2.connect", "pymysql.connect", "create_engine"},
    "process": {"subprocess.run", "subprocess.Popen", "subprocess.call", "os.system", "os.popen"},
    "stdout": {"print"},
    "nondeterminism": {"time.time", "datetime.now", "datetime.datetime.now", "random.random", "random.randint",
                       "random.choice", "uuid.uuid4", "os.urandom"},
    "environment": {"os.getenv", "os.environ.get"},
}
MODULE_EFFECTS = {"requests": "network", "httpx": "network", "socket": "network", "urllib": "network",
                  "sqlite3": "database", "psycopg2": "database", "pymysql": "database", "sqlalchemy": "database",
                  "subprocess": "process", "shutil": "filesystem"}


def dotted(node):
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        base = dotted(node.value)
        return f"{base}.{node.attr}" if base else node.attr
    return None


def complexity(fn):
    score = 1
    for node in ast.walk(fn):
        if isinstance(node, (ast.If, ast.For, ast.While, ast.AsyncFor, ast.IfExp, ast.ExceptHandler, ast.With,
                             ast.Assert, ast.comprehension)):
            score += 1
        elif isinstance(node, ast.BoolOp):
            score += len(node.values) - 1
    return score


def loop_depth(node, depth=0):
    best = depth
    for child in ast.iter_child_nodes(node):
        inc = 1 if isinstance(child, (ast.For, ast.While, ast.AsyncFor, ast.comprehension)) else 0
        best = max(best, loop_depth(child, depth + inc))
    return best


def describe_args(fn):
    args = fn.args
    params = []
    positional = args.posonlyargs + args.args
    defaults = [None] * (len(positional) - len(args.defaults)) + list(args.defaults)
    for arg, default in zip(positional, defaults):
        params.append({"name": arg.arg, "annotation": ast.unparse(arg.annotation) if arg.annotation else None,
                       "default": ast.unparse(default) if default is not None else None, "kind": "positional"})
    if args.vararg:
        params.append({"name": args.vararg.arg, "kind": "varargs", "annotation": None, "default": None})
    for arg, default in zip(args.kwonlyargs, args.kw_defaults):
        params.append({"name": arg.arg, "annotation": ast.unparse(arg.annotation) if arg.annotation else None,
                       "default": ast.unparse(default) if default is not None else None, "kind": "keyword"})
    if args.kwarg:
        params.append({"name": args.kwarg.arg, "kind": "kwargs", "annotation": None, "default": None})
    return params


def analyze(_req):
    stdlib = set(getattr(sys, "stdlib_module_names", ()))
    py_files = []
    for root, dirs, files in os.walk(SRC):
        dirs[:] = sorted(d for d in dirs if not d.startswith(".") and d not in {"__pycache__", "venv", ".venv",
                                                                             "node_modules", "build", "dist"})
        for name in sorted(files):
            if name.endswith(".py"):
                py_files.append(os.path.join(root, name))
    local_modules = {os.path.splitext(os.path.relpath(p, SRC))[0].replace(os.sep, ".") for p in py_files}
    local_tops = {m.split(".")[0] for m in local_modules}
    defined = {}
    parsed = []
    for path in py_files:
        rel = os.path.relpath(path, SRC).replace(os.sep, "/")
        with open(path, "rb") as fh:
            raw = fh.read()
        source = raw.decode("utf-8", "replace")
        try:
            tree = ast.parse(source, filename=rel)
        except SyntaxError as exc:
            emit("file", path=rel, loc=source.count("\n") + 1, error=f"SyntaxError: {exc.msg} (line {exc.lineno})")
            continue
        parsed.append((rel, source, tree))
        for node in tree.body:
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                defined[node.name] = rel
    emit("log", message=f"parsed {len(parsed)} of {len(py_files)} python files")

    for rel, source, tree in parsed:
        module = os.path.splitext(rel)[0].replace("/", ".")
        imports = []
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                imports += [a.name for a in node.names]
            elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
                imports.append(node.module)
        tops = sorted({i.split(".")[0] for i in imports})
        external = [t for t in tops if t not in stdlib and t not in local_tops]
        classes = [n.name for n in tree.body if isinstance(n, ast.ClassDef)]
        emit("file", path=rel, module=module, loc=source.count("\n") + 1, imports=tops, external=external,
             classes=classes, digest="sha256:" + hashlib.sha256(source.encode()).hexdigest())

        targets = [(n, None) for n in tree.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
        for cls in (n for n in tree.body if isinstance(n, ast.ClassDef)):
            targets += [(n, cls.name) for n in cls.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
        for fn, owner in targets:
            calls = sorted({dotted(n.func) for n in ast.walk(fn) if isinstance(n, ast.Call) and dotted(n.func)})
            effects = set()
            for call in calls:
                for kind, names in SIDE_EFFECT_RULES.items():
                    if call in names or any(call.endswith("." + n) for n in names if "." not in n and n != "open"):
                        effects.add(kind)
                top = call.split(".")[0]
                if top in MODULE_EFFECTS:
                    effects.add(MODULE_EFFECTS[top])
            if any(isinstance(n, ast.Global) for n in ast.walk(fn)):
                effects.add("global_state")
            fn_source = ast.get_source_segment(source, fn) or ""
            depth = loop_depth(fn)
            hints = []
            if depth >= 2:
                hints.append(f"nested loops (depth {depth}): possible O(n^{depth}) path - static hint, not measured")
            if "while" in fn_source and "True" in fn_source:
                hints.append("unbounded while loop")
            emit("unit", file=rel, module=module, name=fn.name, owner=owner,
                 qualified_name=f"{module}.{owner + '.' if owner else ''}{fn.name}",
                 kind="method" if owner else "function", is_async=isinstance(fn, ast.AsyncFunctionDef),
                 line_start=fn.lineno, line_end=fn.end_lineno, params=describe_args(fn),
                 returns=ast.unparse(fn.returns) if fn.returns else None, docstring=ast.get_docstring(fn),
                 source=fn_source, digest="sha256:" + hashlib.sha256(fn_source.encode()).hexdigest(),
                 calls=calls, internal_deps=sorted(c for c in calls if c in defined and c != fn.name),
                 side_effects=sorted(effects), complexity=complexity(fn), loop_depth=depth, perf_hints=hints,
                 raise_lines=sorted({n.lineno for n in ast.walk(fn) if isinstance(n, ast.Raise)}),
                 loc=(fn.end_lineno or fn.lineno) - fn.lineno + 1)
    emit("done")


# ---------------------------------------------------------------- input generation

EDGE_POOLS = {
    "str": ["", " ", "a", "Hello World", "  multiple   spaces  ", "UPPER lower", "ünïcödé café", "emoji 😀 here",
            "-0", "1h30m", "tab\tnew\nline", "x" * 300, "The cat. The dog. A cat!", "!!!"],
    "int": [0, 1, -1, 2, 7, 255, 2 ** 31 - 1, -(2 ** 31), 2 ** 63],
    "float": [0.0, -0.0, 1.5, -2.25, 1e-9, 1e308, math.nan, math.inf],
    "bool": [True, False],
    "list": [[], [1], [1, 2, 3], [-1.5, 2.5], ["apple", "avocado", "banana"], [0, 0, 0]],
    "None": [None],
}


def pool_for(annotation, default):
    if annotation:
        for key in ("str", "int", "float", "bool", "list"):
            if annotation.startswith(key):
                return EDGE_POOLS[key]
    if isinstance(default, bool):
        return EDGE_POOLS["bool"]
    for key, typ in (("str", str), ("int", int), ("float", float), ("list", list)):
        if isinstance(default, typ):
            return EDGE_POOLS[key]
    return EDGE_POOLS["str"] + EDGE_POOLS["int"][:4] + EDGE_POOLS["list"][:3] + [None]


def random_value(rng, annotation, default):
    kind = annotation or (type(default).__name__ if default is not inspect.Parameter.empty else "any")
    if kind.startswith("str"):
        alphabet = "abcXYZ019 -_.,!é😀\t"
        return "".join(rng.choice(alphabet) for _ in range(rng.randint(0, 24)))
    if kind.startswith("int"):
        return rng.choice([rng.randint(-10, 10), rng.randint(-(2 ** 40), 2 ** 40)])
    if kind.startswith("float"):
        return rng.choice([rng.uniform(-1e6, 1e6), float(rng.randint(-5, 5)), 0.1 * rng.randint(0, 30)])
    if kind.startswith("bool"):
        return rng.random() < 0.5
    if kind.startswith("list"):
        return [rng.choice([rng.randint(-50, 50), rng.uniform(-5, 5)]) for _ in range(rng.randint(0, 6))]
    return rng.choice([None, rng.randint(-3, 3), "s"])


def generate_cases(fn, count, seed, mode):
    rng = random.Random(seed)
    sig = inspect.signature(fn)
    params = [p for p in sig.parameters.values() if p.kind in (p.POSITIONAL_ONLY, p.POSITIONAL_OR_KEYWORD)]
    hints = {p.name: (p.annotation if isinstance(p.annotation, str) else getattr(p.annotation, "__name__", None))
             if p.annotation is not inspect.Parameter.empty else None for p in params}
    seen, cases = set(), []
    attempts = 0
    while len(cases) < count and attempts < count * 20:
        attempts += 1
        args = []
        for i, p in enumerate(params):
            required = p.default is inspect.Parameter.empty
            if not required and rng.random() < 0.5:
                break
            if mode == "fuzz":
                args.append(random_value(rng, hints[p.name], p.default))
            else:
                pool = pool_for(hints[p.name], None if required else p.default)
                # Walk the first parameter's pool in order so every edge value is covered once.
                args.append(pool[len(cases) % len(pool)] if i == 0 and len(cases) < len(pool) else rng.choice(pool))
        key = json.dumps(encode(args), sort_keys=True)
        if key in seen:
            continue
        seen.add(key)
        cases.append({"args": encode(args), "kwargs": {}, "origin": "fuzz" if mode == "fuzz" else "generated"})
    return cases


# ---------------------------------------------------------------- record / bench

def load_function(module_file, function):
    path = os.path.realpath(os.path.join(SRC, module_file))
    if not path.startswith(os.path.realpath(SRC) + os.sep):
        raise SystemExit("module_file escapes the source root")
    sys.path.insert(0, os.path.dirname(path))
    sys.path.insert(0, SRC)
    spec = importlib.util.spec_from_file_location("pp_target", path)
    module = importlib.util.module_from_spec(spec)
    with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
        spec.loader.exec_module(module)
    target = getattr(module, function, None)
    if not callable(target):
        raise SystemExit(f"{function} is not a callable in {module_file}")
    return target


def snapshot(root):
    effects = []
    for base, _dirs, files in os.walk(root):
        for name in files:
            full = os.path.join(base, name)
            with open(full, "rb") as fh:
                data = fh.read()
            effects.append({"path": os.path.relpath(full, root).replace(os.sep, "/"), "size": len(data),
                            "sha256": hashlib.sha256(data).hexdigest()})
    return sorted(effects, key=lambda e: e["path"])


def raise_line(exc, code):
    """Line in the target file where the exception left the target code (innermost frame there)."""
    if code is None:
        return None
    line = None
    tb = exc.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == code.co_filename:
            line = tb.tb_lineno
        tb = tb.tb_next
    return line


def run_case(fn, case):
    args = decode(case.get("args", []))
    kwargs = decode(case.get("kwargs", {}))
    out, err = io.StringIO(), io.StringIO()
    cwd = os.getcwd()
    with tempfile.TemporaryDirectory(prefix="pp-case-") as scratch:
        os.chdir(scratch)
        started = time.perf_counter_ns()
        try:
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
                value = fn(*args, **kwargs)
            outcome = {"kind": "return", "value": encode(value)}
        except Exception as exc:  # noqa: BLE001 - recording every exception is the point
            outcome = {"kind": "raise", "type": type(exc).__name__, "message": str(exc)}
            line = raise_line(exc, getattr(fn, "__code__", None))
            if line:
                outcome["raise_line"] = line
        duration = (time.perf_counter_ns() - started) // 1000
        effects = snapshot(scratch)
        os.chdir(cwd)
    return {"outcome": outcome, "stdout": out.getvalue(), "stderr": err.getvalue(), "effects": effects,
            "duration_us": duration}


def observable(result):
    return json.dumps({k: result[k] for k in ("outcome", "stdout", "stderr", "effects")}, sort_keys=True)


PIN_EPOCH = 1767225600  # 2026-01-01T00:00:00Z


def pin_clock():
    """Freeze the clock at PIN_EPOCH for code imported after this (time, datetime). Opt-in: pin_clock."""
    import datetime as _dt
    import time as _time

    _time.time = lambda: float(PIN_EPOCH)
    _time.time_ns = lambda: PIN_EPOCH * 1_000_000_000
    real = _dt.datetime

    class PinnedDatetime(real):
        @classmethod
        def now(cls, tz=None):
            utc = real.fromtimestamp(PIN_EPOCH, _dt.timezone.utc)
            return utc.astimezone(tz) if tz else utc.replace(tzinfo=None)

        @classmethod
        def utcnow(cls):
            return real.fromtimestamp(PIN_EPOCH, _dt.timezone.utc).replace(tzinfo=None)

        @classmethod
        def today(cls):
            return cls.now()

    class PinnedDate(_dt.date):
        @classmethod
        def today(cls):
            return _dt.date(2026, 1, 1)

    _dt.datetime = PinnedDatetime
    _dt.date = PinnedDate


def record(req):
    pinned = bool(req.get("pin_clock"))
    if pinned:
        pin_clock()
    fn = load_function(req["module_file"], req["function"])
    cases = list(req.get("cases", []))
    gen = req.get("generate") or {}
    if gen.get("count"):
        cases += generate_cases(fn, int(gen["count"]), int(gen.get("seed", 0)), gen.get("mode", "edge"))
    emit("log", message=f"recording {len(cases)} cases for {req['function']} (python {sys.version.split()[0]})")
    emit("plan", total=len(cases), runtime=f"python {sys.version.split()[0]}")
    for index, case in enumerate(cases):
        if pinned:
            random.seed(0)
        first = run_case(fn, case)
        if pinned:
            random.seed(0)
        second = run_case(fn, case)
        stable = observable(first) == observable(second)
        emit("case", index=index, ref=case.get("ref"), origin=case.get("origin", "manual"), args=case.get("args", []),
             kwargs=case.get("kwargs", {}), stable=stable, **first)
    emit("done")


def bench(req):
    fn = load_function(req["module_file"], req["function"])
    iterations = max(1, min(int(req.get("iterations", 30)), 10000))
    emit("plan", total=len(req["cases"]), runtime=f"python {sys.version.split()[0]}")
    for case in req["cases"]:
        args, kwargs = decode(case.get("args", [])), decode(case.get("kwargs", {}))
        samples = []
        sink = io.StringIO()
        with tempfile.TemporaryDirectory(prefix="pp-bench-") as scratch:
            os.chdir(scratch)
            tracemalloc.start()
            for _ in range(iterations):
                started = time.perf_counter_ns()
                try:
                    with contextlib.redirect_stdout(sink):
                        fn(*args, **kwargs)
                except Exception:  # noqa: BLE001 - erroring cases are timed too
                    pass
                samples.append(time.perf_counter_ns() - started)
            _current, peak = tracemalloc.get_traced_memory()
            tracemalloc.stop()
            os.chdir("/")
        emit("case", ref=case.get("ref"), samples_ns=samples, peak_memory_bytes=peak)
    emit("done")


def main():
    req = json.loads(sys.stdin.read() or "{}")
    command = req.get("command")
    handlers = {"analyze": analyze, "record": record, "bench": bench}
    if command not in handlers:
        raise SystemExit(f"unknown command {command!r}")
    handlers[command](req)


if __name__ == "__main__":
    main()
