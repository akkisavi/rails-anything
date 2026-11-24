# PortPilot Ruby adapter.
#
# Runs in a separate process (never inside Rails). Reads one JSON request on stdin and
# writes JSON lines on stdout. The migrated code must define `module Migrated` with
# singleton methods named like the original functions.
#
# Commands: replay (run each case once, capture behaviour), bench (time N iterations per case).
require "json"
require "stringio"
require "tmpdir"
require "digest"
require "set"

REAL_STDOUT = $stdout.dup
REAL_STDOUT.sync = true

def emit(event, **data)
  REAL_STDOUT.write(JSON.generate(data.merge(event: event)) + "\n")
end

def encode(value)
  case value
  when nil, true, false, String, Integer then value
  when Float
    return { "$float" => "nan" } if value.nan?
    return { "$float" => value.positive? ? "inf" : "-inf" } if value.infinite?
    return { "$float" => "-0.0" } if value.zero? && (1.0 / value).negative?
    return { "$float" => value.to_s } if value == value.floor && value.abs > 2**53 # inexact integral double

    value
  when Array then value.map { |v| encode(v) }
  when Hash then value.to_h { |k, v| [ k.to_s, encode(v) ] }
  when Set then { "$set" => value.map { |v| encode(v) }.sort_by { |v| JSON.generate(v) } }
  else { "$repr" => value.inspect[0, 200] }
  end
end

def decode(value)
  case value
  when Array then value.map { |v| decode(v) }
  when Hash
    if value.key?("$float")
      { "nan" => Float::NAN, "inf" => Float::INFINITY, "-inf" => -Float::INFINITY, "-0.0" => -0.0 }.fetch(value["$float"]) { Float(value["$float"]) }
    elsif value.key?("$bytes") then value["$bytes"].unpack1("m0").b
    elsif value.key?("$set") then Set.new(decode(value["$set"]))
    else value.transform_values { |v| decode(v) }
    end
  else value
  end
end

def snapshot(root)
  Dir.glob("**/*", File::FNM_DOTMATCH, base: root).filter_map do |rel|
    full = File.join(root, rel)
    next unless File.file?(full)
    data = File.binread(full)
    { "path" => rel, "size" => data.bytesize, "sha256" => Digest::SHA256.hexdigest(data) }
  end.sort_by { |e| e["path"] }
end

def call(function, case_data)
  args = decode(case_data.fetch("args", []))
  kwargs = decode(case_data.fetch("kwargs", {})).transform_keys(&:to_sym)
  kwargs.empty? ? Migrated.public_send(function, *args) : Migrated.public_send(function, *args, **kwargs)
end

def run_case(function, case_data)
  out = StringIO.new
  err = StringIO.new
  Dir.mktmpdir("pp-case-") do |scratch|
    Dir.chdir(scratch) do
      started = Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond)
      $stdout, $stderr = out, err
      outcome =
        begin
          { "kind" => "return", "value" => encode(call(function, case_data)) }
        rescue StandardError => e
          { "kind" => "raise", "type" => e.class.name, "message" => e.message }
        ensure
          $stdout, $stderr = STDOUT, STDERR
        end
      duration = (Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond) - started) / 1000
      { "outcome" => outcome, "stdout" => out.string, "stderr" => err.string,
        "effects" => snapshot(scratch), "duration_us" => duration }
    end
  end
end

def load_code(path)
  # Silence output produced while loading the file itself.
  $stdout = StringIO.new
  load(path)
ensure
  $stdout = STDOUT
end

request = JSON.parse($stdin.read)
load_code(request.fetch("code_file"))
function = request.fetch("function")
unless defined?(Migrated) && Migrated.respond_to?(function)
  emit("fatal", message: "Migrated.#{function} is not defined. Define `module Migrated; def self.#{function}(...)`.")
  exit 2
end

emit("plan", total: request["cases"].size, runtime: "ruby #{RUBY_VERSION}")
case request.fetch("command")
when "replay"
  request["cases"].each { |c| emit("case", ref: c["ref"], **run_case(function, c).transform_keys(&:to_sym)) }
when "bench"
  iterations = request.fetch("iterations", 30).to_i.clamp(1, 10_000)
  request["cases"].each do |c|
    samples = Dir.mktmpdir("pp-bench-") do |scratch|
      Dir.chdir(scratch) do
        $stdout = StringIO.new
        Array.new(iterations) do
          started = Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond)
          begin
            call(function, c)
          rescue StandardError
            nil
          end
          Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond) - started
        end
      ensure
        $stdout = STDOUT
      end
    end
    emit("case", ref: c["ref"], samples_ns: samples, peak_memory_bytes: nil)
  end
else
  emit("fatal", message: "unknown command")
  exit 2
end
emit("done")
