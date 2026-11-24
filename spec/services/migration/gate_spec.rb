require "rails_helper"
CLEAN_CHECKS = { "syntax_ok" => true, "warnings" => [], "significant_lines" => 1 }.freeze unless defined?(CLEAN_CHECKS)

RSpec.describe Migration::Gate do
  let(:unit) { create(:migration_unit) }
  let(:gate) { described_class.new(unit.reload) }

  def failing_keys(g = gate) = g.failures.map(&:key)

  it "fails with 'No recording yet'" do
    expect(gate.verdict).to eq("FAIL")
    expect(gate.failures.map(&:detail)).to include("No recording yet")
  end

  it "fails when the recording is stale" do
    create(:recording, migration_unit: unit, source_digest: "sha256:other")
    expect(failing_keys).to include(:fresh)
  end

  context "with recording and attempt" do
    let!(:recording) { create(:recording, migration_unit: unit) }
    let!(:attempt) { unit.migration_attempts.create!(code: "module Migrated; def self.#{unit.name}(x) = x; end", checks: CLEAN_CHECKS) }
    let(:tc) { create(:test_case, recording: recording) }

    def execution(**attrs) = unit.project.executions.create!(migration_unit: unit, **attrs)

    def replay!(status: "succeeded", passed: [ true ], required: true)
      ex = execution(kind: "replay", status: status, migration_attempt: attempt, recording: recording)
      passed.each_with_index { |ok, i| ex.comparisons.create!(test_case: tc, position: i + 1, passed: ok, required: required, strategy: "exact", original: tc.expected) }
      ex
    end

    def fresh_gate = described_class.new(unit.reload)

    it "fails until a replay exists" do
      expect(failing_keys).to eq([ :replay ])
    end

    it "passes with a succeeded replay whose required comparisons pass" do
      replay!(passed: [ true, true ])
      expect(gate.verdict).to eq("PASS")
    end

    it "fails when a required comparison fails" do
      replay!(passed: [ true, false ])
      expect(failing_keys).to include(:required)
    end

    it "ignores failing non-required comparisons" do
      replay!(passed: [ false ], required: false)
      expect(gate.verdict).to eq("PASS")
    end

    it "ignores a replay of an older attempt" do
      replay!
      unit.migration_attempts.create!(code: attempt.code, checks: CLEAN_CHECKS)
      expect(failing_keys(fresh_gate)).to eq([ :replay ])
    end

    it "requires a fuzz run when require_fuzz is set" do
      replay!
      unit.update!(compatibility: { "require_fuzz" => true })
      expect(failing_keys(fresh_gate)).to eq([ :fuzz ])
      execution(kind: "fuzz", status: "succeeded", migration_attempt: attempt, summary: { "pass_rate" => 1.0, "cases" => 10 })
      expect(fresh_gate.verdict).to eq("PASS")
    end

    it "enforces max_slowdown against the benchmark ratio" do
      replay!
      unit.update!(compatibility: { "max_slowdown" => 2 })
      expect(failing_keys(fresh_gate)).to eq([ :performance ])
      execution(kind: "benchmark", status: "succeeded", migration_attempt: attempt, recording: recording, summary: { "ratio" => 3.5 })
      expect(failing_keys(fresh_gate)).to eq([ :performance ])
      execution(kind: "benchmark", status: "succeeded", migration_attempt: attempt, recording: recording, summary: { "ratio" => 1.5 })
      expect(fresh_gate.verdict).to eq("PASS")
    end
  end
end
