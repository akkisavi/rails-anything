require "rails_helper"

# Real end-to-end run: Python original under bubblewrap, Ruby port through the Ruby harness.
RSpec.describe "MVP vertical slice", :sandbox do
  let(:user) { create(:user) }
  let(:project) { create(:project, user: user, name: "Textkit") }
  let(:port) { Rails.root.join("samples/ports/textkit.rb").read }

  def run!(kind, unit: nil, settings: {})
    ex = Executions::Start.call(project: project, user: user, kind: kind, unit: unit, settings: settings)
    ExecutionJob.perform_now(ex.id)
    ex.reload
    expect(ex.status).to eq("succeeded"), "#{kind} #{ex.status}: #{ex.error}\n#{ex.log}"
    ex
  end

  def unit(name) = project.migration_units.find_by!(name: name)

  def record!(name, inputs: [], generate: 5)
    unit(name).update!(manual_inputs: inputs.map { |a| { "args" => a, "kwargs" => {}, "origin" => "manual" } })
    run!("record", unit: unit(name), settings: { generate_count: generate })
    unit(name).current_recording
  end

  def submit!(name, code) = Migration::SubmitAttempt.call(unit(name), user, code: code)

  before { run!("analyze") }

  it "analyzes the sample repo into 8 units with fetch_title high risk" do
    expect(project.migration_units.pluck(:name)).to match_array(%w[slugify parse_duration word_frequencies mean save_summary headline pairwise_overlap fetch_title])
    expect(unit("fetch_title").risk).to eq("high")
    expect(unit("headline").wave).to eq(2) # calls word_frequencies + slugify (wave 1)
    expect(unit("slugify").wave).to eq(1)
    expect(unit("parse_duration").raise_lines.size).to eq(3)
    expect(project.reload.analysis_status).to eq("analyzed")
  end

  it "records, generates a task, rejects a buggy port and approves the correct one" do
    recording = record!("parse_duration", inputs: [ [ "1h30m" ], [ "45s" ], [ "" ], [ "abc" ], [ "x1h" ] ])
    expect(recording.test_cases.count).to be >= 3
    expect(recording.test_cases.map(&:outcome)).to include(a_hash_including("kind" => "raise", "type" => "ValueError"))
    header = JSON.parse(recording.fixture.download.lines.first)
    expect(header["format"]).to eq("portpilot.recording/v1")

    task = Migration::GenerateAgentTask.call(unit("parse_duration"), agent: "claude_code", user: user)
    expect(task.markdown).to include("def parse_duration")
    expect(task.payload["cases"]).not_to be_empty

    submit!("parse_duration", port.sub('"s" => 1', '"s" => 0')) # buggy: ignores seconds
    replay = run!("replay", unit: unit("parse_duration"))
    expect(replay.comparisons.failing.count).to be >= 1
    gate = Migration::Gate.new(unit("parse_duration"))
    expect(gate.verdict).to eq("FAIL")
    expect { Migration::Approve.call(unit("parse_duration"), user) }.to raise_error(Migration::NotAllowed)

    submit!("parse_duration", port)
    replay = run!("replay", unit: unit("parse_duration"))
    expect(replay.comparisons.failing).to be_empty
    expect(Migration::Gate.new(unit("parse_duration")).verdict).to eq("PASS")
    Migration::Approve.call(unit("parse_duration"), user)
    expect(unit("parse_duration").approved_at).to be_present
    Migration::SetRouting.call(unit("parse_duration"), "shadow", user)
    expect(unit("parse_duration").routing).to eq("shadow")
  end

  it "captures file effects for save_summary and the correct port matches them" do
    recording = record!("save_summary", inputs: [ [ "notes", "Hello world. More text." ] ], generate: 0)
    case_ = recording.test_cases.find { |tc| tc.args == [ "notes", "Hello world. More text." ] }
    expect(case_.expected["effects"]).to include(a_hash_including("path" => "summaries/notes.txt"))

    submit!("save_summary", port)
    replay = run!("replay", unit: unit("save_summary"))
    expect(replay.comparisons.failing).to be_empty
    expect(Migration::Gate.new(unit("save_summary")).verdict).to eq("PASS")
  end

  it "records fetch_title as a raise because the network is blocked" do
    recording = record!("fetch_title", inputs: [ [ "http://example.com" ] ], generate: 0)
    expect(recording.test_cases.first.outcome["kind"]).to eq("raise")
  end
end
