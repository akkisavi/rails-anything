module Migration
  # Progress across attempts against the current recording. Stalled = the last STALL_AFTER
  # attempts each failed to beat the best number of passing cases so far. At that point the
  # agent (or developer) should stop iterating and ask for help instead of guessing.
  class Trend
    STALL_AFTER = 3

    Point = Struct.new(:attempt, :passed, :total, keyword_init: true)

    def initialize(unit)
      @unit = unit
    end

    # Best replay per attempt, oldest attempt first.
    def points
      @points ||= begin
        recording = @unit.current_recording
        return [] unless recording

        replays = @unit.executions.where(kind: "replay", status: "succeeded", recording: recording)
                       .includes(:migration_attempt).to_a
        replays.group_by(&:migration_attempt).filter_map do |attempt, runs|
          next unless attempt

          best = runs.max_by { |r| r.summary_hash["passed"].to_i }
          Point.new(attempt: attempt.number, passed: best.summary_hash["passed"].to_i,
                    total: best.summary_hash["passed"].to_i + best.summary_hash["failed"].to_i)
        end.sort_by(&:attempt)
      end
    end

    def stalled? = attempts_without_progress >= STALL_AFTER

    def attempts_without_progress
      best = -1
      streak = 0
      points.each do |p|
        if p.passed > best
          best = p.passed
          streak = 0
        else
          streak += 1
        end
      end
      streak
    end

    def to_h
      { "stalled" => stalled?, "attempts_without_progress" => attempts_without_progress,
        "points" => points.map(&:to_h).map { |h| h.transform_keys(&:to_s) } }
    end
  end
end
