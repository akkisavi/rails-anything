module Fuzz
  # Seeded random inputs run against both implementations. Reproducible: same seed, same inputs.
  class Run < ExecutionService
    private

    def perform
      attempt = execution.migration_attempt or raise Failed, "no migrated implementation submitted"
      count = settings.fetch("count", 50).to_i.clamp(1, 2_000)
      seed = settings.fetch("seed", execution.id).to_i
      timeout = settings.fetch("duration_seconds", 60).to_i.clamp(5, 600)
      compat = unit.compatibility_settings
      execution.stage!("Generating #{count} fuzz inputs with seed #{seed} and running the original")

      originals = []
      sandboxed(Sandbox.source(project.source_language), label: "original", mounts: { src: project.source_root }, timeout: timeout,
                                request: ->(_) { { command: "record", module_file: unit.file_path, function: unit.name,
                                                   cases: [], generate: { count: count, seed: seed, mode: "fuzz" } } }) do |event|
        execution.progress!(total: event["total"]) if event["event"] == "plan"
        originals << event if event["event"] == "case"
      end

      execution.stage!("Running #{originals.size} fuzz inputs against attempt ##{attempt.number}")
      passed = failed = 0
      inputs = originals.each_with_index.map { |o, i| { ref: i, args: o["args"], kwargs: o["kwargs"] } }
      Recordings::RubyRun.call(self, attempt, inputs, command: "replay") do |event|
        next unless event["event"] == "case"

        original = originals.fetch(event["ref"])
        result = Comparisons::Differ.call(original: original, migrated: event, settings: compat)
        execution.comparisons.create!(
          position: event["ref"] + 1, passed: result.passed, required: original["stable"], strategy: compat["strategy"],
          input: { "args" => original["args"], "kwargs" => original["kwargs"] },
          original: original.slice("outcome", "stdout", "stderr", "effects"),
          migrated: event.slice("outcome", "stdout", "stderr", "effects"), differences: result.differences,
          notes: result.notes + (original["stable"] ? [] : [ "original was nondeterministic for this input" ])
        )
        result.passed ? passed += 1 : failed += 1
        execution.progress!(completed: passed, failed: failed)
      end

      total = passed + failed
      { "cases" => total, "passed" => passed, "failed" => failed, "seed" => seed,
        "pass_rate" => total.zero? ? 0.0 : (passed.to_f / total).round(4), "attempt" => attempt.number }
    end
  end
end
