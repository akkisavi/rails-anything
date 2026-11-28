"""Plain-Ruby (non-Rails source) support for the polyglot adapter.

Analysis: top-level `def name` and `def self.name` (module/class functions). Ruby has no types, so
annotations come from YARD `# @param x [Type]` comments, else from a literal default value.
Driver: pp_driver.rb loads the target file, decodes JSON args (with $float tags), finds the function on
the module(s) declared in the file (or Object for top-level defs), and maps exceptions to raise outcomes.
Run with `ruby --disable-gems`; only stdlib `json` is required.
"""
import json
import os
import re
import subprocess

from harness import unit_record

EXTS = {".rb"}
THROW = r"\b(raise|fail)\b"
DEF_RE = re.compile(r"^([ \t]*)def\s+(?:self\.)?([A-Za-z_]\w*[?!]?)\s*(\(([^)]*)\))?([^\n]*)", re.M)
LITERAL_TYPES = [(r"^-?\d+$", "Integer"), (r"^-?\d+\.\d+$", "Float"), (r"^[\"']", "String"), (r"^(true|false)$", "bool"), (r"^\[", "Array")]


def runtime():
    return "ruby " + subprocess.run(["ruby", "-e", "print RUBY_VERSION"], capture_output=True, text=True).stdout.strip()


def imports(text):
    return sorted(set(re.findall(r"^\s*require(?:_relative)?\s+['\"]([^'\"]+)['\"]", text, re.M)))


def parse_params(raw, comment):
    types = dict(re.findall(r"@param\s+(\w+)\s+\[([^\]]+)\]", comment or ""))
    params = []
    for part in [p.strip() for p in (raw or "").split(",") if p.strip()]:
        kind, default = "positional", None
        if part.startswith("&"):
            continue
        if part.startswith("**"):
            kind, name = "kwargs", part[2:]
        elif part.startswith("*"):
            kind, name = "varargs", part[1:]
        else:
            m = re.match(r"(\w+)(:)?\s*(.*)$", part)
            name, default = m.group(1), m.group(3).lstrip("=").strip() or None
            if m.group(2):
                kind = "keyword"
        ann = types.get(name)
        if not ann and default:
            ann = next((t for rx, t in LITERAL_TYPES if re.match(rx, default)), None)
        params.append({"name": name, "annotation": ann, "default": default, "kind": kind})
    return params


def analyze_file(rel, text):
    module = os.path.splitext(rel)[0].replace("/", ".")
    units = []
    for m in DEF_RE.finditer(text):
        indent, name, _paren, raw, rest = m.groups()
        if re.match(r"^\s*=", rest) or re.match(r"^\s*\(?.*\)\s*=", rest):  # endless def: one line
            end = m.end() - 1
        else:
            em = re.compile(r"^" + indent + r"end\b", re.M).search(text, m.end())
            end = em.end() - 1 if em else len(text) - 1
        before = text[:m.start()].rstrip().split("\n")
        comment = "\n".join(l for l in before[-6:] if l.strip().startswith("#"))
        units.append(unit_record(rel, module, name, m.start(), end, text, parse_params(raw, comment), None, THROW))
    return units


DRIVER = r'''require "json"
TARGET = File.realpath(__TARGET__)
FN = __FN__
MODS = __MODS__

def pp_special(s)
  case s
  when "nan" then Float::NAN
  when "inf" then Float::INFINITY
  when "-inf" then -Float::INFINITY
  when "-0.0" then -0.0
  else s.to_f
  end
end

def pp_dec(v)
  case v
  when Hash then v.size == 1 && v["$float"].is_a?(String) ? pp_special(v["$float"]) : v.transform_values { |x| pp_dec(x) }
  when Array then v.map { |x| pp_dec(x) }
  else v
  end
end

def pp_enc(v)
  case v
  when Float
    return { "$float" => "nan" } if v.nan?
    return { "$float" => v > 0 ? "inf" : "-inf" } if v.infinite?
    return { "$float" => "-0.0" } if v.zero? && 1.0 / v < 0
    return { "$float" => v.to_s } if v == v.floor && v.abs > 2**53
    v
  when Array then v.map { |x| pp_enc(x) }
  when Hash then v.to_h { |k, x| [k.to_s, pp_enc(x)] }
  when Symbol then v.to_s
  when nil, true, false, Integer, String then v
  else v.to_s
  end
end

def pp_line(e)
  loc = (e.backtrace_locations || []).find { |l| File.realpath(l.absolute_path || l.path) == TARGET rescue false }
  loc&.lineno
end

def pp_call(recv, args)
  { "kind" => "return", "value" => pp_enc(recv.send(FN, *args)) }
rescue Exception => e # rubocop:disable Lint/RescueException
  o = { "kind" => "raise", "type" => e.class.name, "message" => e.message }
  line = pp_line(e)
  o["raise_line"] = line if line
  o
end

load TARGET
recv = MODS.map { |m| Object.const_get(m) rescue nil }.compact.find { |m| m.respond_to?(FN) } || self
req = JSON.parse($stdin.read)
args = pp_dec(req["args"] || [])
if req["mode"] == "bench"
  samples = Array.new(req["iterations"] || 1) do
    t = Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond)
    pp_call(recv, args)
    Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond) - t
  end
  File.write(ENV["PP_RESULT"], JSON.generate("samples_ns" => samples))
else
  File.write(ENV["PP_RESULT"], JSON.generate("outcome" => pp_call(recv, args)))
end
'''


def prepare(src, rel, unit, work):
    if unit["kind"] != "function":
        raise SystemExit("only top-level Ruby functions can be recorded")
    text = open(os.path.join(src, rel), encoding="utf-8", errors="replace").read()
    mods = re.findall(r"^\s*(?:module|class)\s+([A-Z]\w*(?:::[A-Z]\w*)*)", text, re.M)
    code = DRIVER.replace("__TARGET__", json.dumps(os.path.join(src, rel))).replace("__FN__", json.dumps(unit["name"])) \
                 .replace("__MODS__", json.dumps(mods))
    path = os.path.join(work, "pp_driver.rb")
    open(path, "w", encoding="utf-8").write(code)
    return ["ruby", "--disable-gems", path]
