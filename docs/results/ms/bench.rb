# ruby bench.rb <rounds> : same as bench.js, for the Ruby port
require "json"
require_relative "rails/app/services/ms"

inputs = File.readlines(File.join(__dir__, "inputs.jsonl")).map { |l| JSON.parse(l)["args"] }
call = lambda do |a|
  r = Ms.default(*a)
  r.nil? ? "undefined" : JSON.generate(r)
rescue RuntimeError => e
  "raise:#{e.message}"
end
File.binwrite(File.join(__dir__, "out-ruby.txt"), inputs.map(&call).join("\n") + "\n")
rounds = (ARGV[0] || 200).to_i
20.times { inputs.each(&call) }
t = Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond)
rounds.times { inputs.each(&call) }
ns = Process.clock_gettime(Process::CLOCK_MONOTONIC, :nanosecond) - t
puts JSON.generate(lang: "ruby #{RUBY_VERSION}", calls: rounds * inputs.size, ms: ns / 1e6)
