# PortPilot runtime settings. Everything that executes user code goes through Sandbox.
Rails.application.configure do
  config.x.portpilot.repo_root = Pathname.new(ENV.fetch("PORTPILOT_REPO_ROOT", Rails.root.join("samples").to_s)).expand_path
  config.x.portpilot.wsl_distro = ENV.fetch("PORTPILOT_WSL_DISTRO", "Ubuntu")
  config.x.portpilot.sandbox_timeout = Integer(ENV.fetch("PORTPILOT_SANDBOX_TIMEOUT", "120"))
  config.x.portpilot.memory_limit_bytes = 1.gigabyte
  config.x.portpilot.cpu_seconds = 60
  config.x.portpilot.max_processes = 64
  config.x.portpilot.max_file_bytes = 16.megabytes
  # The weak Ruby runner has no filesystem/network isolation. Never allow it in production by default.
  config.x.portpilot.allow_weak_sandbox = Rails.env.local? || ENV["PORTPILOT_ALLOW_WEAK_SANDBOX"] == "1"
end
