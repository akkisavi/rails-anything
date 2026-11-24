module Migration
  # Decides whether a unit's migrated implementation is proven equivalent enough to approve.
  # Computed live from stored evidence; never cached, never assumed.
  class Gate
    Check = Struct.new(:key, :label, :status, :detail, keyword_init: true) # status: pass | fail | skip

    def initialize(unit)
      @unit = unit
    end

    def checks
      @checks ||= build_checks
    end

    def passed? = checks.none? { |c| c.status == "fail" }
    def verdict = passed? ? "PASS" : "FAIL"
    def failures = checks.select { |c| c.status == "fail" }

    def replay
      return @replay if defined?(@replay)

      @replay = @unit.current_attempt && @unit.current_recording &&
                @unit.executions.where(kind: "replay", migration_attempt: @unit.current_attempt,
                                       recording: @unit.current_recording).order(:created_at).last
    end

    private

    def check(key, label, status, detail) = Check.new(key: key, label: label, status: status, detail: detail)

    def build_checks
      list = []
      recording = @unit.current_recording
      attempt = @unit.current_attempt
      list << check(:recording, "Behaviour recorded", recording ? "pass" : "fail",
                    recording ? "#{recording.case_count} cases (#{recording.unstable_count} unstable)" : "No recording yet")
      if recording
        list << check(:fresh, "Recording matches current source", @unit.recording_stale? ? "fail" : "pass",
                      @unit.recording_stale? ? "Source changed since recording; re-record" : "Source digest matches")
      end
      list << raise_coverage_check(recording) if recording
      list << check(:attempt, "Migrated implementation submitted", attempt ? "pass" : "fail",
                    attempt ? "Attempt ##{attempt.number}" : "No Ruby implementation submitted")
      if attempt
        list << static_check(attempt)
        list << size_check(attempt)
      end
      return list unless recording && attempt

      list.concat(replay_checks(recording))
      list << known_diffs_check
      list << fuzz_check
      list << performance_check
    end

    # Every `raise` in the original must be reached by at least one recorded case,
    # otherwise that error path is unproven.
    def raise_coverage_check(recording)
      label = "Every raise path is recorded"
      return check(:raises, label, "fail", "Re-run analysis to locate raise statements") if @unit.raise_lines.nil?
      return check(:raises, label, "pass", "The original has no raise statements") if @unit.raise_lines.empty?

      raised = recording.test_cases.select(&:raises?)
      if raised.any? && raised.none? { |tc| tc.outcome.key?("raise_line") }
        return check(:raises, label, "fail", "Recording predates raise tracking; re-record")
      end

      reached = raised.filter_map { |tc| tc.outcome["raise_line"] }.to_set
      missing = @unit.raise_lines.reject { |line| reached.include?(line) }
      detail = "#{@unit.raise_lines.size - missing.size}/#{@unit.raise_lines.size} raise statements reached"
      detail += " · add inputs that reach line #{missing.join(', ')} of #{@unit.file_path}" if missing.any?
      check(:raises, label, missing.empty? ? "pass" : "fail", detail)
    end

    def static_check(attempt)
      checks = attempt.checks
      return check(:static, "Ruby parses without warnings", "fail", "Not checked yet; save the attempt again") if checks.nil?

      ok = checks["syntax_ok"] && checks["warnings"].blank?
      detail = ok ? "ruby -wc: Syntax OK" : Array(checks["warnings"]).first(3).join(" · ").presence || "Syntax error"
      check(:static, "Ruby parses without warnings", ok ? "pass" : "fail", detail)
    end

    # Same bound as rust-anything: a port much larger than the original usually means it isn't a port.
    def size_check(attempt)
      limit = (3 * @unit.loc) + 50
      lines = attempt.checks&.dig("significant_lines") || CheckAttempt.significant_lines(attempt.code)
      check(:size, "Port size ≤ 3× original + 50", lines <= limit ? "pass" : "fail",
            "#{lines} code lines (limit #{limit}; original #{@unit.loc})")
    end

    # Each accepted known diff must still be needed by the current replay; otherwise remove it.
    def known_diffs_check
      diffs = @unit.known_diffs.to_a
      return check(:known_diffs, "Known diffs are current", "skip", "No accepted known diffs") if diffs.empty?

      used = replay ? replay.comparisons.where.not(known_diff_id: nil).pluck(:known_diff_id).uniq : []
      stale = diffs.reject { |d| used.include?(d.id) }
      detail = "#{diffs.size - stale.size}/#{diffs.size} still needed by the last replay"
      detail += " · stale: ##{stale.map(&:id).join(', #')} (remove, or replay after adding)" if stale.any?
      check(:known_diffs, "Known diffs are current", stale.empty? ? "pass" : "fail", detail)
    end

    def replay_checks(recording)
      unless replay&.status == "succeeded"
        detail = replay ? "Replay #{replay.status}" : "Replay the recording against attempt ##{@unit.current_attempt.number}"
        return [ check(:replay, "Replayed against current attempt", "fail", detail) ]
      end

      comps = replay.comparisons.to_a
      required = comps.select(&:required)
      failing = required.reject(&:passed)
      raising = required.select { |c| c.original.dig("outcome", "kind") == "raise" }
      effectful = required.select { |c| Array(c.original["effects"]).any? || c.original["stdout"].present? }
      unstable_failing = comps.reject(&:required).reject(&:passed)
      [
        check(:replay, "Replayed against current attempt", "pass", "Execution ##{replay.id}"),
        check(:required, "All required cases pass", failing.empty? ? "pass" : "fail",
              "#{required.size - failing.size}/#{required.size} required cases pass" +
                (failing.any? ? " · failing: ##{failing.first(5).map(&:position).join(', #')}" : "")),
        check(:exceptions, "Exception behaviour matches", raising.all?(&:passed) ? "pass" : "fail",
              "#{raising.count(&:passed)}/#{raising.size} raising cases match"),
        check(:effects, "Side effects and output match", effectful.all?(&:passed) ? "pass" : "fail",
              "#{effectful.count(&:passed)}/#{effectful.size} cases with file effects or output match"),
        check(:unstable, "Unstable cases reviewed", "skip",
              unstable_failing.any? ? "#{unstable_failing.size} nondeterministic cases differ (not required; review them)" : "No differing unstable cases")
      ]
    end

    def fuzz_check
      settings = @unit.compatibility_settings
      fuzz = @unit.executions.where(kind: "fuzz", migration_attempt: @unit.current_attempt, status: "succeeded")
                  .order(:created_at).last
      rate = fuzz&.summary_hash&.dig("pass_rate")
      detail = fuzz ? "Last fuzz run: #{(rate.to_f * 100).round(1)}% of #{fuzz.summary_hash['cases']} inputs match" : "No fuzz run for this attempt"
      return check(:fuzz, "Fuzz threshold", "skip", "#{detail} (not required)") unless settings["require_fuzz"]

      ok = rate && rate >= settings["fuzz_min_pass_rate"].to_f
      check(:fuzz, "Fuzz threshold (≥ #{(settings['fuzz_min_pass_rate'].to_f * 100).round}%)", ok ? "pass" : "fail", detail)
    end

    def performance_check
      limit = @unit.compatibility_settings["max_slowdown"]
      bench = @unit.executions.where(kind: "benchmark", migration_attempt: @unit.current_attempt, status: "succeeded")
                   .order(:created_at).last
      ratio = bench&.summary_hash&.dig("ratio")
      detail = ratio ? "Migrated/original median time ratio: #{ratio.round(2)}× (measured)" : "No benchmark for this attempt"
      return check(:performance, "Performance requirement", "skip", "#{detail} (no limit configured)") if limit.blank?

      ok = ratio && ratio <= limit.to_f
      check(:performance, "Performance (≤ #{limit}× original)", ok ? "pass" : "fail", detail)
    end
  end
end
