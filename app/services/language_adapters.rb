# Registry of source-language adapters. An adapter is a harness that runs INSIDE the sandbox and
# speaks the JSON-lines protocol (docs/ADDING_A_LANGUAGE.md). Detection can see many languages;
# only languages registered here can be analyzed, recorded and replayed, and only when the
# adapter's runtime (`command`) is installed in the bubblewrap host.
module LanguageAdapters
  Adapter = Struct.new(:language, :harness_dir, :entry, :interpreter, :command, :capabilities, :memory_bytes,
                       keyword_init: true)

  ALL = %w[analyze record bench fuzz].freeze
  NODE = { harness_dir: "node", entry: "harness.mjs", interpreter: %w[node --enable-source-maps], command: "node",
           capabilities: ALL, memory_bytes: 4.gigabytes }.freeze # V8 reserves large virtual address ranges

  REGISTRY = {
    "python" => Adapter.new(language: "python", harness_dir: "python", entry: "harness.py", interpreter: %w[python3 -I -B],
                            command: "python3", capabilities: ALL),
    "javascript" => Adapter.new(language: "javascript", **NODE),
    "typescript" => Adapter.new(language: "typescript", **NODE)
  }.freeze

  def self.supported = REGISTRY.keys
  def self.for(language) = REGISTRY[language.to_s]
  def self.supports?(language, capability) = !!self.for(language)&.capabilities&.include?(capability.to_s)

  # Runtime present in the sandbox host?
  def self.runnable?(language)
    adapter = self.for(language)
    !!adapter && Sandbox::Bwrap.available? && Sandbox::Bwrap.command?(adapter.command)
  end

  # "supported" (adapter + runtime), "runtime missing" (adapter, no runtime) or "detected only".
  def self.status(language)
    return "detected only" unless REGISTRY.key?(language.to_s)

    runnable?(language) ? "supported" : "runtime missing"
  end
end
