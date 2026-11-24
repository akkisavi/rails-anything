require "rails_helper"

# The JS/TS adapter, really executed in the sandbox: analyze, record, replay, gate.
RSpec.describe "TypeScript vertical slice", :sandbox do
  include ActiveJob::TestHelper

  let(:user) { create(:user) }
  let(:project) { create(:project, user: user, name: "Cart", repository_path: "cart_ts", source_language: "typescript") }
  let(:port) { Rails.root.join("samples/ports/cart.rb").read }

  def run!(kind, unit: nil, settings: {})
    execution = Executions::Start.call(project: project, user: user, kind: kind, unit: unit, settings: settings)
    ExecutionJob.perform_now(execution.id)
    execution.reload.tap { |e| expect(e.status).to eq("succeeded"), "#{kind} failed: #{e.error}" }
  end

  def unit(name) = project.migration_units.find_by!(name: name)

  before { run!("analyze") }

  it "analyzes exported TS functions with types, throw lines and waves" do
    expect(project.migration_units.pluck(:name)).to match_array(%w[lineTotal applyCoupon formatPrice checkoutSummary])
    expect(unit("lineTotal").params.first).to include("name" => "qty", "annotation" => "number")
    expect(unit("lineTotal").raise_lines).to eq([ 6 ])
    expect(unit("checkoutSummary").wave).to eq(2)
  end

  it "records real outcomes and passes the gate with the reference Ruby port" do
    unit("lineTotal").update!(manual_inputs: [ { "args" => [ -1, 5 ], "kwargs" => {}, "origin" => "manual" } ])
    run!("record", unit: unit("lineTotal"), settings: { "generate_count" => 8 })
    raised = unit("lineTotal").current_recording.test_cases.find { |tc| tc.outcome["kind"] == "raise" }
    expect(raised.outcome).to include("type" => "RangeError", "raise_line" => 6)

    Migration::SubmitAttempt.call(unit("lineTotal"), user, code: port)
    replay = run!("replay", unit: unit("lineTotal"))
    expect(replay.comparisons.failing).to be_empty
    expect(Migration::Gate.new(unit("lineTotal")).verdict).to eq("PASS")
  end
end
