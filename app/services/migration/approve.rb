module Migration
  # Explicit developer approval. Never triggered automatically by a passing test run.
  class Approve
    def self.call(unit, user)
      gate = Gate.new(unit)
      raise NotAllowed, "Gate is FAIL: #{gate.failures.map(&:label).join(', ')}" unless gate.passed?

      ApplicationRecord.transaction do
        unit.update!(status: "approved", approved_at: Time.current, approved_by: user)
        AuditLog.record!(project: unit.project, user: user, action: "unit.approved", subject: unit,
                         attempt: unit.current_attempt.number, replay_execution: gate.replay.id)
      end
    end
  end
end
