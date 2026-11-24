module Recordings
  # Writes an attempt's code into a private temp dir and runs the Ruby harness on it.
  module RubyRun
    def self.call(service, attempt, cases, command:, iterations: nil, &block)
      Dir.mktmpdir("portpilot-attempt-") do |dir|
        File.write(File.join(dir, "attempt.rb"), attempt.code)
        request = lambda do |paths|
          { command: command, function: attempt.migration_unit.name, iterations: iterations, cases: cases,
            code_file: File.join(paths[:code], "attempt.rb") }
        end
        service.send(:sandboxed, Sandbox.ruby, label: "ruby", mounts: { code: dir }, request: request, &block)
      end
    end
  end
end
