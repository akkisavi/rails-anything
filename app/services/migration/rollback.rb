module Migration
  # Immediate return to the original implementation. Always allowed.
  class Rollback
    def self.call(unit, user, reason: nil)
      ApplicationRecord.transaction do
        previous = unit.routing
        unit.update!(routing: "original")
        AuditLog.record!(project: unit.project, user: user, action: "routing.rolled_back", subject: unit,
                         from: previous, reason: reason.to_s.truncate(500))
      end
    end
  end
end
