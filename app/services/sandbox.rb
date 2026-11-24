# Entry point for running untrusted code. Nothing here evaluates code in the Rails process:
# every backend starts a child process from an argv array (no shell, no interpolation).
module Sandbox
  class Unavailable < StandardError; end

  Result = Struct.new(:backend, :exit_status, :stderr, :timed_out, :cancelled, keyword_init: true) do
    def success? = exit_status&.zero? && !timed_out && !cancelled
  end

  HARNESS_DIR = Rails.root.join("adapters")

  def self.settings = Rails.configuration.x.portpilot

  # Original (untrusted) code always runs under bubblewrap through its language adapter.
  # There is no unsandboxed fallback.
  def self.source(language)
    adapter = LanguageAdapters.for(language) or
      raise Unavailable, "no #{language} adapter; supported: #{LanguageAdapters.supported.join(', ')}"
    raise Unavailable, "the #{language} adapter is not implemented yet" unless LanguageAdapters.implemented?(adapter)
    raise Unavailable, "bubblewrap sandbox is not available (#{Bwrap.problem})" unless Bwrap.available?
    unless Bwrap.command?(adapter.command)
      raise Unavailable, "#{adapter.command} is not installed in the sandbox host (needed for #{language})"
    end

    Bwrap.new(interpreter: adapter.interpreter, harness: HARNESS_DIR.join(adapter.harness_dir), entry: adapter.entry,
              memory_bytes: adapter.memory_bytes, max_processes: adapter.max_processes, env: adapter.env || {})
  end

  def self.python = source("python")

  def self.ruby
    if Bwrap.available? && Bwrap.command?("ruby")
      Bwrap.new(interpreter: %w[ruby --disable-gems], harness: HARNESS_DIR.join("ruby"), entry: "harness.rb")
    elsif settings.allow_weak_sandbox
      LocalProcess.new(harness: HARNESS_DIR.join("ruby"), entry: "harness.rb")
    else
      raise Unavailable, "no isolated Ruby runtime: install ruby inside the bubblewrap host " \
                         "or set PORTPILOT_ALLOW_WEAK_SANDBOX=1 (development only)"
    end
  end

  def self.status
    bwrap = Bwrap.available?
    { bwrap: bwrap, bwrap_problem: Bwrap.problem, bwrap_python: bwrap && Bwrap.command?("python3"),
      bwrap_ruby: bwrap && Bwrap.command?("ruby"), weak_ruby_allowed: settings.allow_weak_sandbox,
      host: Bwrap.wsl? ? "WSL2 (#{settings.wsl_distro})" : "native Linux" }
  end
end
