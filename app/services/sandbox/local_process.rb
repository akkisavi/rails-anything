module Sandbox
  # WEAK isolation, for migrated Ruby in development when no bubblewrap Ruby exists.
  # It clears the environment (no credentials), runs in a throwaway directory, enforces a
  # wall-clock timeout and uses no shell. It does NOT restrict network, filesystem or memory.
  class LocalProcess
    NAME = "local_process (weak isolation)".freeze

    def initialize(harness:, entry:)
      @harness = harness
      @entry = entry
    end

    def name = NAME

    def run(mounts:, request:, timeout: Sandbox.settings.sandbox_timeout, cancel: nil, &block)
      Dir.mktmpdir("portpilot-run-") do |scratch|
        env = { "PATH" => File.dirname(RbConfig.ruby), "TMP" => scratch, "TEMP" => scratch, "TMPDIR" => scratch,
                "HOME" => scratch, "SystemRoot" => ENV["SystemRoot"] }.compact
        argv = [ RbConfig.ruby, "--disable-gems", @harness.join(@entry).to_s ]
        runner = ProcessRunner.new(argv: argv, env: env, chdir: scratch, timeout: timeout, backend: NAME)
        runner.run(request.call(mounts.transform_values(&:to_s)), cancel: cancel, &block)
      end
    end
  end
end
