module Recordings
  # Replays every recorded input against the submitted Ruby implementation and compares outcomes.
  class Replay < ExecutionService
    private

    def perform
      attempt = execution.migration_attempt or raise Failed, "no migrated implementation submitted"
      recording = execution.recording or raise Failed, "no recording to replay"
      cases = recording.test_cases.to_a
      settings = unit.compatibility_settings
      execution.stage!("Replaying #{cases.size} recorded cases against attempt ##{attempt.number}")
      execution.progress!(total: cases.size)

      by_id = cases.index_by(&:id)
      passed = failed = 0
      Recordings::RubyRun.call(self, attempt, cases.map { |tc| { ref: tc.id, args: tc.args, kwargs: tc.kwargs } },
                               command: "replay") do |event|
        next unless event["event"] == "case"

        tc = by_id.fetch(event["ref"])
        input = { "args" => tc.args, "kwargs" => tc.kwargs }
        result = Comparisons::Differ.call(original: tc.expected, migrated: event, settings: settings)
        # An accepted known diff passes only this input with exactly this migrated result.
        # Its differences stay on the comparison so the acceptance is visible, never silent.
        known = known_diffs.find { |k| k.matches?(input, event) } unless result.passed
        ok = result.passed || known.present?
        notes = known ? result.notes + [ "accepted known diff ##{known.id}: #{known.reason}" ] : result.notes
        execution.comparisons.create!(
          test_case: tc, position: tc.position, passed: ok, required: tc.required, known_diff: known,
          strategy: settings["strategy"], input: input,
          original: tc.expected, migrated: event.slice("outcome", "stdout", "stderr", "effects", "duration_us"),
          differences: result.differences, notes: notes
        )
        ok ? passed += 1 : failed += 1
        execution.progress!(completed: passed, failed: failed)
      end

      missing = cases.size - passed - failed
      raise Failed, "migrated run stopped early: #{missing} cases have no result" if missing.positive?

      required_failed = execution.comparisons.where(required: true, passed: false).count
      { "passed" => passed, "failed" => failed, "required_failed" => required_failed, "attempt" => attempt.number }
    end

    def known_diffs = @known_diffs ||= unit.known_diffs.to_a

    def after_success
      unit.advance_status!("validated") if Migration::Gate.new(unit.reload).passed?
    end
  end
end
