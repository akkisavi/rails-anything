require "open3"

module Sandbox
  # Streams JSON-lines events from a child process, with a wall-clock timeout and cooperative cancellation.
  class ProcessRunner
    STDERR_LIMIT = 16.kilobytes

    def initialize(argv:, timeout:, backend:, env: {}, chdir: nil)
      @argv = argv
      @env = env
      @chdir = chdir
      @timeout = timeout
      @backend = backend
    end

    def run(request, cancel: nil)
      options = { unsetenv_others: true }
      options[:chdir] = @chdir if @chdir
      state = { timed_out: false, cancelled: false }
      stderr = +""
      status = nil

      Open3.popen3(@env, *@argv, **options) do |stdin, stdout, err, wait|
        stdin.binmode
        stdin.write(JSON.generate(request))
        stdin.close
        err_reader = Thread.new do
          Thread.current.report_on_exception = false
          err.each_line { |l| stderr << l if stderr.bytesize < STDERR_LIMIT }
        rescue IOError
          nil # stream closed when the popen3 block exits
        end
        watchdog = Thread.new { watch(wait, state, cancel) }

        stdout.set_encoding(Encoding::UTF_8)
        stdout.each_line do |line|
          event = parse(line)
          yield event if event && block_given?
        end
        status = wait.value
        watchdog.join(1)
        err_reader.join(1)
      end

      Result.new(backend: @backend, exit_status: status&.exitstatus, stderr: stderr,
                 timed_out: state[:timed_out], cancelled: state[:cancelled])
    end

    private

    def watch(wait, state, cancel)
      deadline = monotonic + @timeout
      until wait.join(0.5)
        state[:timed_out] = true if monotonic > deadline
        state[:cancelled] = true if !state[:timed_out] && cancel&.call
        next unless state[:timed_out] || state[:cancelled]

        kill(wait.pid)
        break
      end
    end

    def parse(line)
      JSON.parse(line)
    rescue JSON::ParserError
      { "event" => "log", "message" => "non-JSON output: #{line.strip.truncate(300)}" }
    end

    def kill(pid)
      Process.kill("KILL", pid)
    rescue Errno::ESRCH, Errno::EINVAL
      nil
    end

    def monotonic = Process.clock_gettime(Process::CLOCK_MONOTONIC)
  end
end
