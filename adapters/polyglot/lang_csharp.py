"""C# support for the polyglot adapter.

Analysis: `public|internal static` methods of classes (regex, nothing executed).
Driver: all .cs files of the source tree plus a generated PpDriver.cs are compiled OFFLINE by
calling the SDK's Roslyn (`csc.dll`) directly against the reference pack, with a portable PDB so
exception stack frames carry line numbers. No NuGet restore / `dotnet build` is involved.
The driver decodes JSON args into the declared parameter types (System.Text.Json), calls the
method and maps exceptions to outcomes (type = exception class name, message as-is).
"""
import glob
import json
import os
import re
import subprocess

from harness import match_brace, unit_record

EXTS = {".cs"}
THROW = r"\bthrow\b"
DOTNET = "/usr/lib/dotnet"
HEAP = "0x30000000"  # 768MB GC cap: stops the runtime reserving hundreds of GB of address space (fits --as 8GB); W^X off: its memfd double-mapping hits RLIMIT_FSIZE (--fsize 16MB)
METHOD_RE = re.compile(
    r"^[ \t]*(?:public|internal)\s+(?:(?:unsafe|new)\s+)*static\s+(?:(?:unsafe|extern)\s+)*([\w<>\[\],.?() ]+?)\s+(\w+)\s*(<[^>(]*>)?\s*\(([^)]*)\)\s*(?:where [^{=]*)?(\{|=>)",
    re.M)
CLASS_RE = re.compile(r"\b(?:class|struct|record)\s+(\w+)")
NS_RE = re.compile(r"^\s*namespace\s+([\w.]+)", re.M)


def runtime():
    vers = sorted(os.path.basename(p) for p in glob.glob(f"{DOTNET}/shared/Microsoft.NETCore.App/*"))
    return ".NET " + (vers[-1] if vers else "?")


def imports(text):
    return sorted(set(re.findall(r"^\s*using\s+(?:static\s+)?([\w.]+)\s*;", text, re.M)))


def split_top(raw):
    parts, depth, cur = [], 0, ""
    for c in raw:
        if c in "<([":
            depth += 1
        elif c in ">)]":
            depth -= 1
        if c == "," and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += c
    return parts + [cur]


def parse_params(raw):
    params = []
    for part in split_top(raw):
        part = re.sub(r"\[[A-Za-z]\w*(\([^)]*\))?\]", "", part.split("=")[0]).strip()  # attributes, default values
        part = re.sub(r"^(this|params|in|ref|out)\s+", "", part)
        if not part:
            continue
        typ, _, name = part.rpartition(" ")
        params.append({"name": name, "annotation": typ.strip(), "default": None, "kind": "positional"})
    return params


def analyze_file(rel, text):
    ns = (NS_RE.search(text) or [None, "global"])[1]
    classes = [(m.start(), m.group(1)) for m in CLASS_RE.finditer(text)]
    units = []
    for m in METHOD_RE.finditer(text):
        if m.group(3) or m.group(2) == "Main":  # generic methods and entrypoints are not recordable
            continue
        owner = next((n for pos, n in reversed(classes) if pos < m.start()), None)
        if m.group(5) == "{":
            end = match_brace(text, m.end() - 1)
        else:
            end = text.find(";", m.end())
        unit = unit_record(rel, ns, m.group(2), m.start(), end, text, parse_params(m.group(4)),
                           m.group(1).strip(), THROW, owner=owner)
        unit["kind"] = "function"  # static methods are plain functions for recording purposes
        units.append(unit)
    return units


DRIVER = r'''using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text.Json;
using System.Text.Json.Serialization;

static class PpDriver
{
    sealed class DblConv : JsonConverter<double>
    {
        public override double Read(ref Utf8JsonReader r, Type t, JsonSerializerOptions o)
        {
            if (r.TokenType == JsonTokenType.StartObject)
            {
                using var d = JsonDocument.ParseValue(ref r);
                string s = d.RootElement.GetProperty("$float").GetString();
                switch (s)
                {
                    case "nan": return double.NaN;
                    case "inf": return double.PositiveInfinity;
                    case "-inf": return double.NegativeInfinity;
                    case "-0.0": return -0.0;
                }
                return double.Parse(s, CultureInfo.InvariantCulture);
            }
            return r.GetDouble();
        }

        public override void Write(Utf8JsonWriter w, double v, JsonSerializerOptions o)
        {
            string tag = double.IsNaN(v) ? "nan" : double.IsPositiveInfinity(v) ? "inf" : double.IsNegativeInfinity(v) ? "-inf"
                : (v == 0 && double.IsNegative(v)) ? "-0.0" : null;
            if (tag != null) { w.WriteStartObject(); w.WriteString("$float", tag); w.WriteEndObject(); return; }
            string txt = v.ToString("R", CultureInfo.InvariantCulture);
            if (v == Math.Truncate(v) && Math.Abs(v) > 9007199254740992.0) { w.WriteStartObject(); w.WriteString("$float", txt); w.WriteEndObject(); return; }
            if (txt.IndexOfAny(new[] { '.', 'E', 'e' }) < 0) txt += ".0";
            w.WriteRawValue(txt);
        }
    }

    static readonly JsonSerializerOptions Opt = new JsonSerializerOptions { Converters = { new DblConv() } };

    static void Write(string json) => File.WriteAllText(Environment.GetEnvironmentVariable("PP_RESULT"), json);

    static string Raise(string type, string msg, int line)
    {
        var o = new System.Collections.Generic.Dictionary<string, object> { ["kind"] = "raise", ["type"] = type, ["message"] = msg };
        if (line > 0) o["raise_line"] = line;
        return JsonSerializer.Serialize(o, Opt);
    }

    static string Outcome(Func<string> call)
    {
        try { return "{\"kind\":\"return\",\"value\":" + call() + "}"; }
        catch (Exception ex)
        {
            int line = 0;
            foreach (var f in new StackTrace(ex, true).GetFrames())
                if (f.GetFileName() != null && Path.GetFileName(f.GetFileName()) == "__FILE__" && f.GetFileLineNumber() > 0) { line = f.GetFileLineNumber(); break; }
            return Raise(ex.GetType().Name, ex.Message, line);
        }
    }

    static int Main()
    {
        using var doc = JsonDocument.Parse(Console.In.ReadToEnd());
        var root = doc.RootElement;
        var args = root.GetProperty("args");
        string mode = root.GetProperty("mode").GetString();
__DECODE__
        Func<string> call = __CALL__;
        if (mode == "bench")
        {
            int n = root.GetProperty("iterations").GetInt32();
            var samples = new long[n];
            for (int i = 0; i < n; i++)
            {
                long t0 = Stopwatch.GetTimestamp();
                Outcome(call);
                samples[i] = (Stopwatch.GetTimestamp() - t0) * 1000000000L / Stopwatch.Frequency;
            }
            Write("{\"samples_ns\":[" + string.Join(",", samples) + "]}");
            return 0;
        }
        Write("{\"outcome\":" + Outcome(call) + "}");
        return 0;
    }
}
'''


def prepare(src, rel, unit, work):
    if not unit["owner"]:
        raise SystemExit("only static methods can be recorded")
    ns = unit["module"]
    qual = (f"{ns}." if ns != "global" else "") + f"{unit['owner']}.{unit['name']}"
    decode, args = [], []
    for i, p in enumerate(unit["params"]):
        decode.append(f"        {p['annotation']} a{i};\n"
                      f"        try {{ a{i} = JsonSerializer.Deserialize<{p['annotation']}>(args[{i}].GetRawText(), Opt); }}\n"
                      f"        catch (Exception e) {{ Write(\"{{\\\"outcome\\\":\" + Raise(\"TypeError\", e.Message, 0) + \"}}\"); return 0; }}")
        args.append(f"a{i}")
    call = f"{qual}({', '.join(args)})"
    ret = unit["returns"]
    if ret == "void":
        lam = f"() => {{ {call}; return \"null\"; }}"
    else:
        lam = f"() => JsonSerializer.Serialize<{ret}>({call}, Opt)"
    code = DRIVER.replace("__DECODE__", "\n".join(decode)).replace("__FILE__", os.path.basename(rel)).replace("__CALL__", lam)
    open(os.path.join(work, "PpDriver.cs"), "w", encoding="utf-8").write(code)

    csc = sorted(glob.glob(f"{DOTNET}/sdk/*/Roslyn/bincore/csc.dll"))[-1]
    refdir = sorted(glob.glob(f"{DOTNET}/packs/Microsoft.NETCore.App.Ref/*/ref/net*"))[-1]
    ver = os.path.basename(os.path.dirname(os.path.dirname(refdir)))
    sources = [os.path.join(work, "PpDriver.cs")]
    for root, dirs, names in os.walk(src):
        dirs[:] = [d for d in dirs if d not in ("bin", "obj", ".git")]
        sources += [os.path.join(root, n) for n in names if n.endswith(".cs")]
    dll = os.path.join(work, "PpDriver.dll")
    env = dict(os.environ, HOME=work, DOTNET_CLI_HOME=work, DOTNET_NOLOGO="1", DOTNET_CLI_TELEMETRY_OPTOUT="1",
               DOTNET_SKIP_FIRST_TIME_EXPERIENCE="1", DOTNET_GCHeapHardLimit=HEAP, DOTNET_EnableWriteXorExecute="0", DOTNET_gcConcurrent="0", DOTNET_TieredCompilation="0")
    cmd = ["dotnet", csc, "-nologo", "-noconfig", "-nostdlib+", "-target:exe", "-debug:portable", "-optimize+",
           "-main:PpDriver", "-nullable-", "-parallel-", f"-out:{dll}"]
    cmd += [f"-reference:{p}" for p in sorted(glob.glob(os.path.join(refdir, "*.dll")))] + sources
    for _ in range(3):  # thread creation can fail under a busy per-user RLIMIT_NPROC; Roslyn then crashes: retry
        proc = subprocess.run(cmd, cwd=work, env=env, capture_output=True)
        if proc.returncode == 0:
            break
    if proc.returncode != 0:
        raise subprocess.CalledProcessError(proc.returncode, cmd, proc.stdout, proc.stderr)
    rc = os.path.join(work, "PpDriver.runtimeconfig.json")
    with open(rc, "w") as fh:
        json.dump({"runtimeOptions": {"tfm": "net" + re.match(r"\d+\.\d+", ver).group(0), "rollForward": "LatestMajor",
                                      "framework": {"name": "Microsoft.NETCore.App", "version": ver},
                                      "configProperties": {"System.GC.Concurrent": False}}}, fh)
    return ["env", "DOTNET_TieredCompilation=0", "DOTNET_gcConcurrent=0", "DOTNET_gcServer=0", f"DOTNET_GCHeapHardLimit={HEAP}", "DOTNET_EnableWriteXorExecute=0", "DOTNET_CLI_TELEMETRY_OPTOUT=1",
            "DOTNET_NOLOGO=1", f"DOTNET_CLI_HOME={work}", "dotnet", "exec", "--runtimeconfig", rc, dll]
