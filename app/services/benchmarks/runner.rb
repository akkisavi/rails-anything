module Benchmarks
  # Times recorded cases on both implementations. Timings are taken inside each process
  # (process start-up excluded), on this machine, so they are measurements, not general claims.
  class Runner < ExecutionService
    CASE_LIMIT = 25
    MIN_SAMPLES_FOR_VERDICT = 30
    NOISE_BAND = (0.9..1.1)

    private

    def perform
      attempt = execution.migration_attempt or raise Failed, "no migrated implementation submitted"
      recording = execution.recording or raise Failed, "no recording"
      iterations = settings.fetch("iterations", 50).to_i.clamp(5, 1_000)
      cases = recording.test_cases.where(stable: true).limit(CASE_LIMIT).map { |tc| { ref: tc.id, args: tc.args, kwargs: tc.kwargs } }
      raise Failed, "no stable recorded cases to benchmark" if cases.empty?

      execution.progress!(total: cases.size * 2)
      execution.stage!("Timing #{cases.size} cases × #{iterations} iterations on the original")
      original = {}
      sandboxed(Sandbox.source(project.source_language), label: "original", mounts: { src: project.source_root },
                                request: ->(_) { { command: "bench", module_file: unit.file_path, function: unit.name,
                                                   iterations: iterations, cases: cases } }) do |event|
        next unless event["event"] == "case"

        original[event["ref"]] = event
        execution.progress!(completed: original.size)
      end

      execution.stage!("Timing the same cases on attempt ##{attempt.number}")
      migrated = {}
      Recordings::RubyRun.call(self, attempt, cases, command: "bench", iterations: iterations) do |event|
        next unless event["event"] == "case"

        migrated[event["ref"]] = event
        execution.progress!(completed: original.size + migrated.size)
      end

      summarize(cases, original, migrated, iterations)
    end

    def summarize(cases, original, migrated, iterations)
      per_case = cases.map do |c|
        o = Stats.describe(original.dig(c[:ref], "samples_ns").to_a)
        m = Stats.describe(migrated.dig(c[:ref], "samples_ns").to_a)
        ratio = o["median_ns"].to_i.positive? && m["median_ns"] ? m["median_ns"].to_f / o["median_ns"] : nil
        { "test_case_id" => c[:ref], "original" => o, "migrated" => m, "ratio" => ratio&.round(4),
          "original_peak_memory_bytes" => original.dig(c[:ref], "peak_memory_bytes") }
      end
      all_o = Stats.describe(original.values.flat_map { |e| e["samples_ns"] })
      all_m = Stats.describe(migrated.values.flat_map { |e| e["samples_ns"] })
      ratio = Stats.geometric_mean(per_case.filter_map { |c| c["ratio"] })
      enough = [ all_o["samples"], all_m["samples"] ].min >= MIN_SAMPLES_FOR_VERDICT
      verdict =
        if !enough || ratio.nil? then "inconclusive (not enough samples)"
        elsif NOISE_BAND.cover?(ratio) then "no meaningful difference (within ±10%)"
        elsif ratio < 1 then "migrated faster (#{(1 / ratio).round(2)}× by median)"
        else "migrated slower (#{ratio.round(2)}× by median)"
        end
      { "iterations" => iterations, "cases" => per_case.size, "original" => all_o, "migrated" => all_m,
        "ratio" => ratio&.round(4), "verdict" => verdict, "per_case" => per_case,
        "method" => "in-process monotonic timer per call; process start-up and sandbox overhead excluded",
        "memory" => "original: tracemalloc peak (Python heap only); migrated: not measured" }
    end
  end
end
