"""PHP support for the polyglot adapter.

Analysis: top-level `function` declarations (methods inside classes are skipped).
Driver: nothing compiles; prepare writes pp_driver.php, which requires the target file, decodes JSON args
(with $float tags), calls the function, maps thrown Throwables to raise outcomes and encodes the result
(floats stay floats via json_encode's serialize_precision=-1).
"""
import json
import os
import re
import subprocess

from harness import match_brace, unit_record

EXTS = {".php"}
THROW = r"\bthrow\b"
FUNC_RE = re.compile(r"^function\s+&?([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(?::\s*([?\w|\x5c]+))?\s*\{", re.M)
PARAM_RE = re.compile(r"^(?:([?\w|\x5c]+)\s+)?(&)?(\.\.\.)?\$(\w+)\s*(?:=\s*(.+))?$", re.S)


def runtime():
    out = subprocess.run(["php", "-r", "echo PHP_VERSION;"], capture_output=True, text=True).stdout.strip()
    return "php " + out


def imports(text):
    return sorted(set(re.findall(r"(?:require|include)(?:_once)?\s*\(?\s*['\"]([^'\"]+)['\"]", text)) |
                  set(re.findall(r"^use\s+([\w\x5c]+)", text, re.M)))


def split_params(raw):
    parts, depth, cur = [], 0, ""
    for c in raw:
        depth += c in "([" and 1 or (c in ")]" and -1 or 0)
        if c == "," and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += c
    return parts + [cur]


def parse_params(raw):
    params = []
    for part in [p.strip() for p in split_params(raw) if p.strip()]:
        m = PARAM_RE.match(part)
        if m:
            params.append({"name": m.group(4), "annotation": m.group(1), "default": (m.group(5) or "").strip() or None,
                           "kind": "varargs" if m.group(3) else "positional"})
    return params


def analyze_file(rel, text):
    ns = (re.search(r"^namespace\s+([\w\x5c]+)\s*;", text, re.M) or [None, ""])[1]
    module = ns.replace("\\", ".") or os.path.splitext(rel)[0].replace("/", ".")
    units = []
    for m in FUNC_RE.finditer(text):
        end = match_brace(text, m.end() - 1)
        units.append(unit_record(rel, module, m.group(1), m.start(), end, text, parse_params(m.group(2)), m.group(3), THROW))
    return units


DRIVER = r'''<?php
error_reporting(E_ALL & ~E_DEPRECATED);
$ppTarget = realpath(__TARGET__);
$ppFn = __FN__;

function ppSpecial($s) {
    switch ($s) {
        case "nan": return NAN;
        case "inf": return INF;
        case "-inf": return -INF;
        case "-0.0": return -0.0;
    }
    return (float)$s;
}

function ppDec($v) {
    if (is_array($v)) {
        if (count($v) === 1 && isset($v['$float']) && is_string($v['$float'])) {
            return ppSpecial($v['$float']);
        }
        return array_map('ppDec', $v);
    }
    return $v;
}

function ppEnc($v) {
    if (is_float($v)) {
        if (is_nan($v)) return ['$float' => 'nan'];
        if (is_infinite($v)) return ['$float' => $v > 0 ? 'inf' : '-inf'];
        if ($v == 0 && fdiv(1, $v) < 0) return ['$float' => '-0.0'];
        if ($v == floor($v) && abs($v) > 9007199254740992) return ['$float' => json_encode($v)];
        return $v;
    }
    if (is_array($v)) {
        if ($v === []) return [];
        $out = array_map('ppEnc', $v);
        return array_is_list($v) ? $out : (object)$out;
    }
    if (is_object($v)) return ppEnc(get_object_vars($v));
    return $v;
}

function ppWrite($v) {
    ini_set('serialize_precision', '-1');
    file_put_contents(getenv('PP_RESULT'), json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION | JSON_INVALID_UTF8_SUBSTITUTE));
}

function ppLine($e, $target) {
    if (realpath($e->getFile()) === $target) return $e->getLine();
    foreach ($e->getTrace() as $f) {
        if (isset($f['file']) && realpath($f['file']) === $target) return $f['line'];
    }
    return null;
}

function ppCall($fn, $args, $target) {
    try {
        return ['kind' => 'return', 'value' => ppEnc($fn(...$args))];
    } catch (Throwable $e) {
        $o = ['kind' => 'raise', 'type' => get_class($e), 'message' => $e->getMessage()];
        $line = ppLine($e, $target);
        if ($line) $o['raise_line'] = $line;
        return $o;
    }
}

require_once $ppTarget;
$req = json_decode(stream_get_contents(STDIN), true);
$args = ppDec($req['args'] ?? []);
if (($req['mode'] ?? 'call') === 'bench') {
    $samples = [];
    for ($i = 0; $i < ($req['iterations'] ?? 1); $i++) {
        $t = hrtime(true);
        ob_start();
        ppCall($ppFn, $args, $ppTarget);
        ob_end_clean();
        $samples[] = hrtime(true) - $t;
    }
    ppWrite(['samples_ns' => $samples]);
} else {
    ppWrite(['outcome' => ppCall($ppFn, $args, $ppTarget)]);
}
'''


def prepare(src, rel, unit, work):
    if unit["kind"] != "function":
        raise SystemExit("only top-level PHP functions can be recorded")
    ns = (re.search(r"^namespace\s+([\w\x5c]+)\s*;", open(os.path.join(src, rel), encoding="utf-8", errors="replace").read(), re.M) or [None, ""])[1]
    fn = ("\\" + ns + "\\" if ns else "") + unit["name"]
    code = DRIVER.replace("__TARGET__", json.dumps(os.path.join(src, rel))).replace("__FN__", json.dumps(fn))
    path = os.path.join(work, "pp_driver.php")
    open(path, "w", encoding="utf-8").write(code)
    return ["php", "-d", "display_errors=stderr", "-d", "serialize_precision=-1", path]
