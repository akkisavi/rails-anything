"""Go support for the polyglot adapter.

Analysis: top-level `func` declarations (methods are listed as kind=method, not recordable).
Driver: the target package is copied, rewritten to `package main` (a user `main` becomes
`ppUserMain`), and a generated `pp_driver.go` decodes JSON args into the declared parameter
types, calls the function, and maps `(T, error)` returns and panics to outcomes.
Builds offline (GOPROXY=off), so only stdlib / vendored dependencies are supported.
"""
import os
import re
import subprocess

from harness import line_of, match_brace, unit_record

EXTS = {".go"}
THROW = r"\bpanic\(|errors\.New\(|fmt\.Errorf\("
FUNC_RE = re.compile(r"^func\s+(\(\s*\w*\s*\*?(\w+)[^)]*\)\s*)?([A-Za-z_]\w*)\s*(\[[^\]]*\])?\s*\(([^)]*)\)\s*([^{\n]*)\{", re.M)


def runtime():
    return subprocess.run(["go", "version"], capture_output=True, text=True).stdout.strip().replace("go version ", "")


def imports(text):
    block = re.search(r"import\s*\(([^)]*)\)", text)
    single = re.findall(r'^import\s+"([^"]+)"', text, re.M)
    return sorted(set(re.findall(r'"([^"]+)"', block.group(1)) if block else []) | set(single))


def parse_params(raw):
    params, pending = [], []
    for part in [p.strip() for p in raw.split(",") if p.strip()]:
        bits = part.split(None, 1)
        if len(bits) == 1:  # name without type yet (`a, b int`) or an unnamed type
            pending.append(bits[0])
            continue
        name, typ = bits
        for p in pending:
            params.append({"name": p, "annotation": typ.strip(), "default": None, "kind": "positional"})
        pending = []
        params.append({"name": name, "annotation": typ.strip(), "default": None,
                       "kind": "varargs" if typ.strip().startswith("...") else "positional"})
    return params


def analyze_file(rel, text):
    if rel.endswith("_test.go"):
        return []
    pkg = (re.search(r"^package\s+(\w+)", text, re.M) or [None, "main"])[1]
    units = []
    for m in FUNC_RE.finditer(text):
        name = m.group(3)
        if name in ("main", "init") or m.group(4):  # entrypoints and generic functions are not recordable
            continue
        end = match_brace(text, m.end() - 1)
        units.append(unit_record(rel, pkg, name, m.start(), end, text, parse_params(m.group(5)),
                                 m.group(6).strip() or None, THROW, owner=m.group(2)))
    return units


def returns_of(ret):
    ret = (ret or "").strip()
    if not ret:
        return []
    if ret.startswith("("):
        inner = ret[1:-1]
        return [p.split()[-1] for p in inner.split(",") if p.strip()]
    return [ret]


DRIVER = r'''package main

import (
	"encoding/json"
	"fmt"
	"math"
	"os"
	"reflect"
	"regexp"
	"runtime/debug"
	"strconv"
	"time"
)

func ppSpecial(s string) float64 {
	switch s {
	case "nan":
		return math.NaN()
	case "inf":
		return math.Inf(1)
	case "-inf":
		return math.Inf(-1)
	case "-0.0":
		return math.Copysign(0, -1)
	}
	f, _ := strconv.ParseFloat(s, 64)
	return f
}

func ppDecode(raw json.RawMessage, target interface{}) error {
	var tag map[string]interface{}
	if json.Unmarshal(raw, &tag) == nil {
		if s, ok := tag["$float"].(string); ok {
			el := reflect.ValueOf(target).Elem()
			if el.Kind() == reflect.Float64 || el.Kind() == reflect.Float32 {
				el.SetFloat(ppSpecial(s))
				return nil
			}
			return fmt.Errorf("cannot use float %s as %s", s, el.Type())
		}
	}
	return json.Unmarshal(raw, target)
}

func ppEnc(v interface{}) interface{} {
	if v == nil {
		return nil
	}
	rv := reflect.ValueOf(v)
	switch rv.Kind() {
	case reflect.Float32, reflect.Float64:
		f := rv.Float()
		switch {
		case math.IsNaN(f):
			return map[string]string{"$float": "nan"}
		case math.IsInf(f, 1):
			return map[string]string{"$float": "inf"}
		case math.IsInf(f, -1):
			return map[string]string{"$float": "-inf"}
		case f == 0 && math.Signbit(f):
			return map[string]string{"$float": "-0.0"}
		case f == math.Trunc(f) && math.Abs(f) > 9007199254740992:
			return map[string]string{"$float": strconv.FormatFloat(f, 'g', -1, 64)}
		case f == math.Trunc(f):
			return json.Number(strconv.FormatFloat(f, 'f', 1, 64)) // keep 2.0 a float in JSON
		}
		return f
	case reflect.Slice, reflect.Array:
		if rv.Kind() == reflect.Slice && rv.IsNil() {
			return []interface{}{}
		}
		out := make([]interface{}, rv.Len())
		for i := range out {
			out[i] = ppEnc(rv.Index(i).Interface())
		}
		return out
	case reflect.Map:
		out := map[string]interface{}{}
		for _, k := range rv.MapKeys() {
			out[fmt.Sprint(k.Interface())] = ppEnc(rv.MapIndex(k).Interface())
		}
		return out
	}
	return v
}

var ppFile = regexp.MustCompile(`/__FILE__:(\d+)`)

func ppRaise(typ, msg string, line int) map[string]interface{} {
	o := map[string]interface{}{"kind": "raise", "type": typ, "message": msg}
	if line > 0 {
		o["raise_line"] = line
	}
	return o
}

func ppErrType(err error) string {
	t := fmt.Sprintf("%T", err)
	if t == "*errors.errorString" || t == "*fmt.wrapError" || t == "*fmt.wrapErrors" {
		return "error"
	}
	return t
}

func ppCall(call func() (interface{}, error)) (o map[string]interface{}) {
	defer func() {
		if r := recover(); r != nil {
			line := 0
			if m := ppFile.FindAllStringSubmatch(string(debug.Stack()), -1); len(m) > 0 {
				line, _ = strconv.Atoi(m[0][1])
			}
			o = ppRaise("panic", fmt.Sprint(r), line)
		}
	}()
	v, err := call()
	if err != nil {
		return ppRaise(ppErrType(err), err.Error(), 0)
	}
	return map[string]interface{}{"kind": "return", "value": ppEnc(v)}
}

func ppWrite(v interface{}) {
	b, _ := json.Marshal(v)
	_ = os.WriteFile(os.Getenv("PP_RESULT"), b, 0o600)
}

func main() {
	var req struct {
		Mode       string            `json:"mode"`
		Args       []json.RawMessage `json:"args"`
		Iterations int               `json:"iterations"`
	}
	_ = json.NewDecoder(os.Stdin).Decode(&req)
__DECODE__
	call := func() (interface{}, error) {
__CALL__
	}
	if req.Mode == "bench" {
		samples := make([]int64, 0, req.Iterations)
		for i := 0; i < req.Iterations; i++ {
			t0 := time.Now()
			ppCall(call)
			samples = append(samples, time.Since(t0).Nanoseconds())
		}
		ppWrite(map[string]interface{}{"samples_ns": samples})
		return
	}
	ppWrite(map[string]interface{}{"outcome": ppCall(call)})
}
'''


def prepare(src, rel, unit, work):
    if unit["kind"] != "function":
        raise SystemExit("only top-level Go functions can be recorded")
    pkg_dir = os.path.join(src, os.path.dirname(rel))
    if not any(os.path.exists(os.path.join(d, "go.mod")) for d in _parents(pkg_dir, src)):
        with open(os.path.join(src, "go.mod"), "w") as fh:
            fh.write("module ppsrc\n\ngo 1.21\n")
    for name in os.listdir(pkg_dir):  # the package becomes `main` so unexported functions are callable
        if name.endswith(".go") and not name.endswith("_test.go"):
            p = os.path.join(pkg_dir, name)
            code = open(p, encoding="utf-8").read()
            code = re.sub(r"^package\s+\w+", "package main", code, count=1, flags=re.M)
            code = re.sub(r"^func\s+main\s*\(", "func ppUserMain(", code, flags=re.M)
            open(p, "w", encoding="utf-8").write(code)

    decode, args = [], []
    for i, p in enumerate(unit["params"]):
        typ = p["annotation"]
        if typ.startswith("..."):
            typ = "[]" + typ[3:]
            args.append(f"a{i}...")
        else:
            args.append(f"a{i}")
        decode.append(f"\tvar a{i} {typ}\n\tif len(req.Args) > {i} {{\n\t\tif err := ppDecode(req.Args[{i}], &a{i}); err != nil {{\n"
                      f"\t\t\tppWrite(map[string]interface{{}}{{\"outcome\": ppRaise(\"TypeError\", err.Error(), 0)}})\n\t\t\treturn\n\t\t}}\n\t}}")
    call = f"{unit['name']}({', '.join(args)})"
    rets = returns_of(unit["returns"])
    if not rets:
        body = f"\t\t{call}\n\t\treturn nil, nil"
    elif rets == ["error"]:
        body = f"\t\treturn nil, {call}"
    elif len(rets) == 2 and rets[1] == "error":
        body = f"\t\tr0, err := {call}\n\t\treturn r0, err"
    elif len(rets) == 1:
        body = f"\t\treturn {call}, nil"
    else:
        names = [f"r{i}" for i in range(len(rets))]
        tail_err = rets[-1] == "error"
        body = f"\t\t{', '.join(names)} := {call}\n"
        if tail_err:
            body += f"\t\tif {names[-1]} != nil {{\n\t\t\treturn nil, {names[-1]}\n\t\t}}\n\t\treturn []interface{{}}{{{', '.join(names[:-1])}}}, nil"
        else:
            body += f"\t\treturn []interface{{}}{{{', '.join(names)}}}, nil"
    driver = DRIVER.replace("__DECODE__", "\n".join(decode)).replace("__CALL__", body) \
                   .replace("__FILE__", re.escape(os.path.basename(rel)))
    open(os.path.join(pkg_dir, "pp_driver.go"), "w", encoding="utf-8").write(driver)
    out = os.path.join(work, "ppdrv")
    env = dict(os.environ, GOCACHE=os.path.join(work, "gocache"), GOPATH=os.path.join(work, "gopath"),
               GOFLAGS="-mod=mod", GOPROXY="off", GOTOOLCHAIN="local", CGO_ENABLED="0", HOME=work)
    subprocess.run(["go", "build", "-o", out, "."], cwd=pkg_dir, env=env, check=True, capture_output=True)
    return [out]


def _parents(path, stop):
    path = os.path.abspath(path)
    stop = os.path.abspath(stop)
    while True:
        yield path
        if path == stop or len(path) <= len(stop):
            return
        path = os.path.dirname(path)
