ENV["BUNDLE_GEMFILE"] ||= File.expand_path("../Gemfile", __dir__)

require "bundler/setup" # Set up gems listed in the Gemfile.
require "bootsnap/setup" # Speed up boot time by caching expensive operations.

# Local development settings (DB credentials etc.) live in .env.local, which is gitignored.
env_file = File.expand_path("../.env.local", __dir__)
if File.exist?(env_file)
  File.foreach(env_file) do |line|
    key, value = line.strip.split("=", 2)
    ENV[key] ||= value if key && value && !key.start_with?("#")
  end
end
