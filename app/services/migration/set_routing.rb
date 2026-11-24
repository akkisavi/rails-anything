module Migration
  # Changes which implementation a unit's callers should use. Requires prior approval.
  class SetRouting
    def self.call(unit, routing, user)
      raise NotAllowed, "unknown routing #{routing}" unless MigrationUnit::ROUTINGS.include?(routing)
      raise NotAllowed, "Approve the unit before routing traffic to it" if routing != "original" && unit.approved_at.nil?

      ApplicationRecord.transaction do
        previous = unit.routing
        unit.update!(routing: routing)
        AuditLog.record!(project: unit.project, user: user, action: "routing.changed", subject: unit,
                         from: previous, to: routing)
      end
    end
  end
end
