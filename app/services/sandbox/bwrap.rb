require "open3"

module Sandbox
  # bubblewrap sandbox: no network, private pid/ipc/uts/user namespaces, read-only system and
  # source mounts, throwaway tmpfs, cleared environment, rlimits (memory, CPU, processes, file size)
  # and a wall-clock timeout. On Windows it runs inside WSL2.
  class Bwrap
    NAME = "bwrap".freeze

    class << self
      def wsl? = Gem.win_platform?

      def host_prefix
        wsl? ? [ File.join(ENV.fetch("SystemRoot", "C:/Windows"), "System32", "wsl.exe"), "-d", Sandbox.settings.wsl_distro, "-e" ] : []
      end

      # The child gets a cleared environment; Windows still needs SystemRoot to start wsl.exe.
      def host_env = wsl? ? { "SystemRoot" => ENV.fetch("SystemRoot", "C:\\Windows") } : {}

      def available?
        return @available if defined?(@available)

        @available = probe(%w[bwrap --version])
        @problem ||= "bwrap not found" unless @available
        @available
      end

      def problem
        available?
        @problem
      end

      def command?(name)
        @commands ||= {}
        return @commands[name] if @commands.key?(name)

        @commands[name] = probe([ "sh", "-c", "command -v #{name.gsub(/[^a-z0-9]/, '')}" ])
      end

      # Windows path -> path inside WSL (D:/a/b -> /mnt/d/a/b).
      def host_path(path)
        text = path.to_s.tr("\\", "/")
        return text unless wsl?

        text.sub(%r{\A([A-Za-z]):/}) { "/mnt/#{Regexp.last_match(1).downcase}/" }
      end

      private

      def probe(argv)
        _out, _err, status = Open3.capture3(*host_prefix, *argv)
        status.success?
      rescue SystemCallError => e
        @problem = e.message
        false
      end
    end

    def initialize(interpreter:, harness:, entry:, memory_bytes: nil, max_processes: nil, env: {})
      @memory_bytes = memory_bytes
      @max_processes = max_processes
      @env = env
      @interpreter = interpreter
      @harness = harness
      @entry = entry
    end

    def name = NAME

    # mounts: { label => host directory }, each bound read-only at /work/<label>.
    # request: lambda receiving the in-sandbox mount paths, returning the JSON request.
    def run(mounts:, request:, timeout: Sandbox.settings.sandbox_timeout, cancel: nil, &block)
      inside = mounts.to_h { |label, _| [ label, "/work/#{label}" ] }
      runner = ProcessRunner.new(argv: argv(mounts, timeout), env: self.class.host_env, timeout: timeout + 10,
                                 backend: NAME)
      runner.run(request.call(inside), cancel: cancel, &block)
    end

    private

    def argv(mounts, timeout)
      s = Sandbox.settings
      binds = mounts.flat_map { |label, dir| [ "--ro-bind", self.class.host_path(dir), "/work/#{label}" ] }
      [ *self.class.host_prefix,
       "prlimit", "--as=#{@memory_bytes || s.memory_limit_bytes}", "--cpu=#{s.cpu_seconds}", "--nproc=#{@max_processes || s.max_processes}",
       "--fsize=#{s.max_file_bytes}", "--",
       "timeout", "--kill-after=5", timeout.to_s,
       "bwrap", "--unshare-all", "--die-with-parent", "--new-session", "--clearenv",
       "--setenv", "PATH", "/usr/bin:/bin", "--setenv", "HOME", "/tmp", "--setenv", "LANG", "C.UTF-8", *@env.flat_map { |k, v| [ "--setenv", k.to_s, v.to_s ] },
       "--ro-bind", "/usr", "/usr", "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64",
       "--symlink", "usr/bin", "/bin", "--ro-bind-try", "/etc/alternatives", "/etc/alternatives",
       "--proc", "/proc", "--dev", "/dev", "--tmpfs", "/tmp",
       "--ro-bind", self.class.host_path(@harness), "/work/harness", *binds,
       "--chdir", "/tmp", *@interpreter, "/work/harness/#{@entry}" ]
    end
  end
end
