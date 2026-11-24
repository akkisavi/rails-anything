# Registry of source-language adapters. An adapter is a harness that runs INSIDE the sandbox and
# speaks the JSON-lines protocol (docs/ADDING_A_LANGUAGE.md). Detection can see many languages;
# only languages registered here can be analyzed, recorded and replayed, and only when the
# adapter's runtime (`command`) is installed in the bubblewrap host.
module LanguageAdapters
  Adapter = Struct.new(:language, :harness_dir, :entry, :interpreter, :command, :capabilities, :memory_bytes,
                       :max_processes, :env, keyword_init: true)

  ALL = %w[analyze record bench fuzz].freeze
  NODE = { harness_dir: "node", entry: "harness.mjs", interpreter: %w[node --enable-source-maps], command: "node",
           capabilities: ALL, memory_bytes: 4.gigabytes }.freeze # V8 reserves large virtual address ranges

  REGISTRY = {
    "python" => Adapter.new(language: "python", harness_dir: "python", entry: "harness.py", interpreter: %w[python3 -I -B],
                            command: "python3", capabilities: ALL),
    "javascript" => Adapter.new(language: "javascript", **NODE),
    "typescript" => Adapter.new(language: "typescript", **NODE)
  }.merge(
    # Compiled/other languages: adapters/polyglot/harness.py + lang_<language>.py builds a driver per function.
    { "go" => "go", "php" => "php", "ruby" => "ruby", "java" => "javac", "kotlin" => "kotlinc", "csharp" => "dotnet",
      "rust" => "rustc", "swift" => "swiftc" }.to_h do |language, command|
      [ language, Adapter.new(language: language, harness_dir: "polyglot", entry: "harness.py", interpreter: %w[python3 -B],
                              command: command, capabilities: ALL, memory_bytes: 8.gigabytes, max_processes: 256,
                              env: { "PORTPILOT_LANGUAGE" => language }) ]
    end
  ).freeze

  def self.supported = REGISTRY.keys
  def self.for(language) = REGISTRY[language.to_s]
  def self.supports?(language, capability) = !!self.for(language)&.capabilities&.include?(capability.to_s)

  # Runtime present in the sandbox host?
  def self.runnable?(language)
    adapter = self.for(language)
    return false unless adapter && implemented?(adapter)

    Sandbox::Bwrap.available? && Sandbox::Bwrap.command?(adapter.command)
  end

  # Polyglot languages need their lang_<language>.py module; the others ship their own harness.
  def self.implemented?(adapter)
    file = adapter.harness_dir == "polyglot" ? "lang_#{adapter.language}.py" : adapter.entry
    Rails.root.join("adapters", adapter.harness_dir, file).exist?
  end

  # "supported" (adapter + runtime), "runtime missing" (adapter, no runtime) or "detected only".
  def self.status(language)
    return "detected only" unless REGISTRY.key?(language.to_s)
    return "adapter planned" unless implemented?(self.for(language))

    runnable?(language) ? "supported" : "runtime missing"
  end
end
