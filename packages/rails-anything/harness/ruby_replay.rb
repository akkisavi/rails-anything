# rails-anything replay harness: runs a Ruby port against recorded cases.
#
# Request on stdin: {"code_file", "receiver" ("Pricing" / "Pricing::Discount"), "method",
#   "instance" (true = Receiver.new.method), "rails_root" (boot Rails first, optional),
#   "command" ("replay" | "bench"), "cases" [{ref, args, kwargs}], "iterations"}
# Events on stdout: plan, case {ref, outcome, stdout, stderr, effects, duration_us}, done.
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
  when Symbol then value.to_s
  when Float
    return { "$float" => "nan" } if value.nan?
    return { "$float" => value.positive? ? "inf" : "-inf" } if value.infinite?
    return { "$float" => "-0.0" } if value.zero? && (1.0 / value).negative?
    return { "$float" => value.to_s } if value == value.floor && value.abs > 2**53

    value
  when Array then value.map { |v| encode(v) }
  when Hash then value.to_h { |k, v| [ k.to_s, encode(v) ] }
  when Set then { "$set" => value.map { |v| encode(v) }.sort_by { |v| JSON.generate(v) } }
  else
    if defined?(BigDecimal) && value.is_a?(BigDecimal) then value.to_f
    elsif value.respond_to?(:as_json) then encode(value.as_json)
    else { "$repr" => value.inspect[0, 200] }
    end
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
    elsif value.key?("$tuple") then decode(value["$tuple"])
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

request = JSON.parse($stdin.read)

# Recorded with --pin-clock: the original saw 2026-01-01T00:00:00Z, so the port sees it too.
# (Random numbers cannot be pinned across languages: pass them in as arguments instead.)
if request["pin_clock"]
  require "date"
  PIN_TIME = Time.at(1_767_225_600).utc.freeze
  Time.singleton_class.prepend(Module.new { def now(**) = PIN_TIME.dup })
  Date.singleton_class.prepend(Module.new { def today(*) = Date.new(2026, 1, 1) })
  DateTime.singleton_class.prepend(Module.new { def now(*) = DateTime.new(2026, 1, 1, 0, 0, 0) })
end

$stdout = StringIO.new
begin
  if request["rails_root"]
    ENV["RAILS_ENV"] ||= "test"
    require File.join(request["rails_root"], "config", "environment")
  end
  load(request.fetch("code_file"))
rescue Exception => e # rubocop:disable Lint/RescueException
  $stdout = STDOUT
  emit("fatal", message: "loading #{request['code_file']} failed: #{e.class}: #{e.message}")
  exit 2
ensure
  $stdout = STDOUT
end

receiver = begin
  Object.const_get(request.fetch("receiver"))
rescue NameError
  emit("fatal", message: "#{request['receiver']} is not defined in #{request['code_file']}")
  exit 2
end
target = request["instance"] ? receiver.new : receiver
method = request.fetch("method")
unless target.respond_to?(method)
  emit("fatal", message: "#{request['receiver']}#{request['instance'] ? '#' : '.'}#{method} is not defined")
  exit 2
end

call = lambda do |c|
  args = decode(c.fetch("args", []))
  kwargs = decode(c.fetch("kwargs", {})).transform_keys(&:to_sym)
  kwargs.empty? ? target.public_send(method, *args) : target.public_send(method, *args, **kwargs)
end

emit("plan", total: request["cases"].size, runtime: "ruby #{RUBY_VERSION}")
case request.fetch("command", "replay")
when "replay"
  request["cases"].each do |c|
    out = StringIO.new
    err = StringIO.new
    Dir.mktmpdir("ra-case-") do |scratch|
      Dir.chdir(scratch) do
        started = Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond)
        $stdout, $stderr = out, err
        outcome =
          begin
            { "kind" => "return", "value" => encode(call.call(c)) }
          rescue StandardError, SystemStackError, NoMemoryError => e
            line = e.backtrace&.find { |f| f.start_with?(request["code_file"]) }&.split(":")&.[](1).to_i
            { "kind" => "raise", "type" => e.class.name, "message" => e.message, "raise_line" => line }
          ensure
            $stdout, $stderr = STDOUT, STDERR
          end
        took = (Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond) - started) / 1000
        emit("case", ref: c["ref"], outcome: outcome, stdout: out.string, stderr: err.string,
                     effects: snapshot(scratch), duration_us: took)
      end
    end
  end
when "bench"
  n = request.fetch("iterations", 30).to_i.clamp(1, 10_000)
  request["cases"].each do |c|
    $stdout = StringIO.new
    samples = Array.new(n) do
      t0 = Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond)
      begin
        call.call(c)
      rescue StandardError
        nil
      end
      Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond) - t0
    end
    $stdout = STDOUT
    emit("case", ref: c["ref"], samples_ns: samples)
  end
end
emit("done")
