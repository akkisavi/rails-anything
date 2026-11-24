require "rails_helper"

# The polyglot adapter with Go, really executed in the sandbox: analyze, build driver, record, replay, gate.
RSpec.describe "Go vertical slice", :sandbox do
  let(:user) { create(:user) }
  let(:project) { create(:project, user: user, name: "Money", repository_path: "money_go", source_language: "go") }
  let(:port) { Rails.root.join("samples/ports/money.rb").read }

  def run!(kind, unit: nil, settings: {})
    execution = Executions::Start.call(project: project, user: user, kind: kind, unit: unit, settings: settings)
    ExecutionJob.perform_now(execution.id)
    execution.reload.tap { |e| expect(e.status).to eq("succeeded"), "#{kind} failed: #{e.error}" }
  end

  def unit(name) = project.migration_units.find_by!(name: name)

  before { run!("analyze") }

  it "analyzes Go functions with types, error/panic sites and waves" do
    expect(project.migration_units.pluck(:name)).to include("ParseAmount", "Split", "Average", "Format", "group")
    expect(unit("ParseAmount").params.first).to include("name" => "s", "annotation" => "string")
    expect(unit("ParseAmount").raise_lines).to eq([ 15, 19, 26 ])
    expect(unit("Format").wave).to eq(2)
  end

  it "records errors with their lines and passes the gate with the Ruby port" do
    unit("ParseAmount").update!(manual_inputs: [ [ "$12.5" ], [ "1.234" ], [ "" ], [ "abc" ] ].map { |a| { "args" => a, "kwargs" => {}, "origin" => "manual" } })
    run!("record", unit: unit("ParseAmount"), settings: { "generate_count" => 4 })
    lines = unit("ParseAmount").current_recording.test_cases.filter_map { |tc| tc.outcome["raise_line"] }.uniq.sort
    expect(lines).to eq([ 15, 19, 26 ])

    Migration::SubmitAttempt.call(unit("ParseAmount"), user, code: port)
    expect(run!("replay", unit: unit("ParseAmount")).comparisons.failing).to be_empty
    expect(Migration::Gate.new(unit("ParseAmount")).verdict).to eq("PASS")
  end
end
