# Registry of source-language adapters. An adapter is a harness that runs INSIDE the sandbox and
# speaks the JSON-lines protocol (docs/ADDING_A_LANGUAGE.md). Detection can see many languages;
# only languages registered here can be analyzed, recorded and replayed.
module LanguageAdapters
  Adapter = Struct.new(:language, :harness_dir, :entry, :interpreter, :capabilities, keyword_init: true)

  REGISTRY = {
    "python" => Adapter.new(language: "python", harness_dir: "python", entry: "harness.py",
                            interpreter: %w[python3 -I -B], capabilities: %w[analyze record bench fuzz])
  }.freeze

  def self.supported = REGISTRY.keys
  def self.for(language) = REGISTRY[language.to_s]
  def self.supports?(language, capability) = !!self.for(language)&.capabilities&.include?(capability.to_s)

  # "supported" when an adapter exists, else "detected only".
  def self.status(language) = REGISTRY.key?(language.to_s) ? "supported" : "detected only"
end
