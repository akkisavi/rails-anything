require "rails_helper"

RSpec.describe Executions::Start do
  let(:user) { create(:user) }
  let(:project) { create(:project, user: user) }
  let(:unit) { create(:migration_unit, project: project) }

  def start(kind, unit: self.unit) = described_class.call(project: project, user: user, kind: kind, unit: unit)

  it "raises Invalid for replay without an attempt" do
    create(:recording, migration_unit: unit)
    expect { start("replay") }.to raise_error(described_class::Invalid, /Ruby implementation/)
  end

  it "raises Invalid when recording a method-kind unit" do
    method_unit = create(:migration_unit, project: project, kind: "method")
    expect { start("record", unit: method_unit) }.to raise_error(described_class::Invalid, /can't be recorded/)
  end

  it "raises Invalid for unknown kinds and missing units" do
    expect { start("bogus") }.to raise_error(described_class::Invalid)
    expect { start("record", unit: nil) }.to raise_error(described_class::Invalid)
  end

  it "is idempotent while an execution is active" do
    first = start("record")
    expect(start("record")).to eq(first)
    expect(project.executions.count).to eq(1)
  end

  it "audits execution.requested, enqueues the job and filters settings" do
    ex = described_class.call(project: project, user: user, kind: "record", unit: unit, settings: { "generate_count" => "5", "evil" => "1" })
    expect(ex.settings).to eq("generate_count" => 5)
    expect(AuditLog.where(project: project, action: "execution.requested", subject: ex)).to exist
    expect(ExecutionJob).to have_been_enqueued.with(ex.id)
  end
end
