require "rails_helper"

# Checks adopted from rust-anything: raise-path coverage, port size, static checks,
# known diffs, stall detection and dependency waves.
RSpec.describe "Migration gate gap checks" do
  let(:user) { create(:user) }
  let(:project) { create(:project, user: user) }
  let(:unit) { create(:migration_unit, project: project, loc: 10, raise_lines: [ 12, 15 ]) }
  let(:recording) { create(:recording, migration_unit: unit) }
  let(:clean) { { "syntax_ok" => true, "warnings" => [], "significant_lines" => 5 } }

  def gate_check(key) = Migration::Gate.new(unit.reload).checks.find { |c| c.key == key }

  def raise_case(line)
    create(:test_case, recording: recording,
                       expected: { "outcome" => { "kind" => "raise", "type" => "ValueError", "message" => "x", "raise_line" => line } })
  end

  describe "raise coverage" do
    it "fails until every raise line is reached by a recorded case" do
      raise_case(12)
      check = gate_check(:raises)
      expect(check.status).to eq("fail")
      expect(check.detail).to include("line 15")

      raise_case(15)
      expect(gate_check(:raises).status).to eq("pass")
    end

    it "fails when raise sites are unknown (analysis predates the check)" do
      unit.update!(raise_lines: nil)
      recording
      expect(gate_check(:raises).detail).to include("Re-run analysis")
    end
  end

  describe "attempt checks" do
    it "records syntax errors and warnings from ruby -wc" do
      bad = Migration::SubmitAttempt.call(unit, user, code: "module Migrated\n  def self.#{unit.name}(x)\n    x +\n  end\nend\n")
      expect(bad.reload.checks["syntax_ok"]).to be(false)

      warn = Migration::SubmitAttempt.call(unit, user, code: "module Migrated\n  def self.#{unit.name}(x)\n    unused = 1\n    x\n  end\nend\n")
      expect(warn.reload.checks["syntax_ok"]).to be(true)
      expect(warn.checks["warnings"].join).to include("unused")
      recording
      expect(gate_check(:static).status).to eq("fail")
    end

    it "passes clean code and enforces the 3x + 50 size limit" do
      Migration::SubmitAttempt.call(unit, user, code: "module Migrated\n  def self.#{unit.name}(x)\n    x\n  end\nend\n")
      recording
      expect(gate_check(:static).status).to eq("pass")
      expect(gate_check(:size).status).to eq("pass")

      long = "module Migrated\n  def self.#{unit.name}(x)\n#{"    x = x\n" * 90}    x\n  end\nend\n"
      Migration::SubmitAttempt.call(unit, user, code: long)
      expect(gate_check(:size).status).to eq("fail")
      expect(gate_check(:size).detail).to include("limit 80")
    end
  end

  describe "known diffs" do
    let(:attempt) { unit.migration_attempts.create!(code: "module Migrated; def self.#{unit.name}(x) = x; end", checks: clean) }
    let(:migrated) { { "outcome" => { "kind" => "return", "value" => 2 }, "stdout" => "", "stderr" => "", "effects" => [] } }

    def replay_with(known: nil)
      tc = create(:test_case, recording: recording, args: [ 1 ])
      replay = unit.executions.create!(project: project, kind: "replay", status: "succeeded",
                                       migration_attempt: attempt, recording: recording)
      replay.comparisons.create!(test_case: tc, position: tc.position, passed: known.present?, required: true,
                                 strategy: "exact", input: { "args" => [ 1 ], "kwargs" => {} }, original: tc.expected,
                                 migrated: migrated, differences: [ { "path" => "$" } ], known_diff: known)
    end

    it "matches only the exact input and migrated result" do
      known = unit.known_diffs.create!(args: [ 1 ], kwargs: {}, actual: migrated, reason: "intended")
      expect(known.matches?({ "args" => [ 1 ], "kwargs" => {} }, migrated)).to be(true)
      expect(known.matches?({ "args" => [ 2 ], "kwargs" => {} }, migrated)).to be(false)
      expect(known.matches?({ "args" => [ 1 ] }, migrated.merge("stdout" => "x"))).to be(false)
    end

    it "is current only while the last replay still needs it" do
      known = unit.known_diffs.create!(args: [ 1 ], kwargs: {}, actual: migrated, reason: "intended")
      replay_with(known: known)
      expect(gate_check(:known_diffs).status).to eq("pass")

      unit.known_diffs.create!(args: [ 9 ], kwargs: {}, actual: migrated, reason: "never used")
      expect(gate_check(:known_diffs).status).to eq("fail")
      expect(gate_check(:known_diffs).detail).to include("stale")
    end

    it "requires a reason" do
      expect(unit.known_diffs.build(args: [ 1 ], actual: migrated, reason: "").valid?).to be(false)
    end
  end

  describe Migration::Trend do
    def replay(attempt_number, passed, failed)
      attempt = unit.migration_attempts.find_by(number: attempt_number) ||
                unit.migration_attempts.create!(number: attempt_number, code: "module Migrated; def self.#{unit.name}(x) = x; end")
      unit.executions.create!(project: project, kind: "replay", status: "succeeded", migration_attempt: attempt,
                              recording: recording, summary: { "passed" => passed, "failed" => failed })
    end

    it "is stalled after three attempts without beating the best pass count" do
      replay(1, 5, 5)
      replay(2, 7, 3)
      replay(3, 7, 3)
      replay(4, 6, 4)
      expect(described_class.new(unit).stalled?).to be(false)
      replay(5, 7, 3)
      trend = described_class.new(unit)
      expect(trend.stalled?).to be(true)
      expect(trend.to_h["points"].map { |p| p["passed"] }).to eq([ 5, 7, 7, 6, 7 ])
    end

    it "resets when an attempt passes more cases" do
      [ [ 1, 5 ], [ 2, 5 ], [ 3, 5 ], [ 4, 6 ] ].each { |n, p| replay(n, p, 10 - p) }
      expect(described_class.new(unit).stalled?).to be(false)
    end
  end

  describe Migration::Waves do
    def unit_named(name, deps)
      create(:migration_unit, project: project, name: name, qualified_name: "m.#{name}",
                              dependencies: { "internal" => deps })
    end

    it "puts dependencies in earlier waves and cycles in one shared wave" do
      leaf = unit_named("leaf", [])
      mid = unit_named("mid", [ "leaf" ])
      a = unit_named("ping", %w[pong mid])
      b = unit_named("pong", [ "ping" ])
      top = unit_named("top", [ "ping" ])
      described_class.call(project)

      expect([ leaf, mid, a, b, top ].map { |u| u.reload.wave }).to eq([ 1, 2, 3, 3, 4 ])
      expect(project.migration_units.by_priority.first).to eq(leaf)
    end
  end
end
