namespace :portpilot do
  desc "Detect languages, frameworks and dependencies of a repository (read-only). Usage: bin/rails 'portpilot:detect[path]'"
  task :detect, [ :path ] => :environment do |_t, args|
    path = args[:path].presence or abort("usage: bin/rails 'portpilot:detect[path/to/repo]'")
    abort("not a directory: #{path}") unless File.directory?(path)

    puts JSON.pretty_generate(Projects::Detect.call(File.realpath(path)))
  end

  desc "List source languages that have a sandboxed adapter"
  task languages: :environment do
    LanguageAdapters::REGISTRY.each_value do |a|
      puts "#{a.language.ljust(12)} #{a.capabilities.join(', ')}  (adapters/#{a.harness_dir}/#{a.entry})"
    end
    puts "Detectable (no adapter yet): #{(Projects::Detect::EXTENSIONS.keys - LanguageAdapters.supported).join(', ')}"
  end

  desc "Show sandbox availability"
  task sandbox: :environment do
    Sandbox.status.each { |k, v| puts "#{k}: #{v.inspect}" }
  end
end
