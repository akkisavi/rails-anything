require "rails_helper"

RSpec.describe "Migration rollout" do
  let(:user) { create(:user) }
  let(:project) { create(:project, user: user) }
  let(:unit) { create(:migration_unit, project: project) }
  let(:code) { "module Migrated; def self.#{unit.name}(x) = x; end" }

  def actions = AuditLog.where(project: project).pluck(:action)

  # Builds the evidence the gate needs without running a sandbox.
  def make_gate_pass!
    rec = create(:recording, migration_unit: unit)
    tc = create(:test_case, recording: rec)
    attempt = Migration::SubmitAttempt.call(unit, user, code: code)
    ex = project.executions.create!(kind: "replay", status: "succeeded", migration_unit: unit, migration_attempt: attempt, recording: rec)
    ex.comparisons.create!(test_case: tc, position: 1, passed: true, strategy: "exact", original: tc.expected)
  end

  describe Migration::Approve do
    it "raises NotAllowed when the gate fails" do
      expect { described_class.call(unit, user) }.to raise_error(Migration::NotAllowed, /Gate is FAIL/)
      expect(unit.reload.approved_at).to be_nil
    end

    it "approves and audits when the gate passes" do
      make_gate_pass!
      described_class.call(unit, user)
      expect(unit.reload).to have_attributes(status: "approved", approved_by: user)
      expect(actions).to include("unit.approved")
    end
  end

  describe Migration::SetRouting do
    it "refuses shadow/migrated until approved" do
      %w[shadow migrated].each do |r|
        expect { described_class.call(unit, r, user) }.to raise_error(Migration::NotAllowed, /Approve/)
      end
      expect(unit.reload.routing).to eq("original")
    end

    it "rejects unknown routing and allows it once approved" do
      expect { described_class.call(unit, "bogus", user) }.to raise_error(Migration::NotAllowed)
      unit.update!(approved_at: Time.current)
      described_class.call(unit, "shadow", user)
      expect(unit.reload.routing).to eq("shadow")
      expect(actions).to include("routing.changed")
    end
  end

  describe Migration::Rollback do
    it "sets original and audits" do
      unit.update!(approved_at: Time.current, routing: "migrated")
      described_class.call(unit, user, reason: "bad")
      expect(unit.reload.routing).to eq("original")
      expect(AuditLog.find_by(action: "routing.rolled_back").details).to include("from" => "migrated", "reason" => "bad")
    end
  end

  describe Migration::SubmitAttempt do
    it "revokes approval and routing on a new attempt" do
      unit.update!(approved_at: Time.current, approved_by: user, routing: "migrated", status: "approved")
      described_class.call(unit, user, code: code)
      expect(unit.reload).to have_attributes(approved_at: nil, approved_by: nil, routing: "original", status: "implemented")
      expect(actions).to include("unit.approval_revoked", "attempt.submitted")
    end

    it "numbers attempts" do
      described_class.call(unit, user, code: code)
      expect(described_class.call(unit, user, code: code).number).to eq(2)
    end
  end
end
