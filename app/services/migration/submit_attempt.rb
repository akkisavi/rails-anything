module Migration
  # Stores a new Ruby implementation. A new attempt invalidates any earlier approval
  # and routes back to the original until the new code passes the gate again.
  class SubmitAttempt
    def self.call(unit, user, code:, notes: nil)
      ApplicationRecord.transaction do
        attempt = unit.migration_attempts.create!(user: user, code: code, notes: notes)
        if unit.approved_at
          unit.update!(approved_at: nil, approved_by: nil, status: "implemented", routing: "original")
          AuditLog.record!(project: unit.project, user: user, action: "unit.approval_revoked", subject: unit,
                           reason: "new attempt ##{attempt.number}")
        else
          unit.advance_status!("implemented")
        end
        AuditLog.record!(project: unit.project, user: user, action: "attempt.submitted", subject: attempt,
                         number: attempt.number, bytes: attempt.code.bytesize)
        attempt
      end.tap { |attempt| CheckAttempt.call(attempt) }
    end
  end
end
