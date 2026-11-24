require "rails_helper"

RSpec.describe Comparisons::Differ do
  def ret(value, **extra) = { "outcome" => { "kind" => "return", "value" => value }, "stdout" => "", "stderr" => "", "effects" => [] }.merge(extra)
  def boom(type, msg = "x") = { "outcome" => { "kind" => "raise", "type" => type, "message" => msg }, "stdout" => "", "stderr" => "", "effects" => [] }

  def diff(orig, mig, **settings)
    described_class.call(original: orig, migrated: mig, settings: MigrationUnit::DEFAULT_COMPATIBILITY.merge(settings.stringify_keys))
  end

  def paths(result) = result.differences.map { |d| [ d["path"], d["kind"] ] }

  it "passes equal outcomes" do
    expect(diff(ret("a"), ret("a"))).to have_attributes(passed: true, differences: [], notes: [])
  end

  it "reports a changed value" do
    r = diff(ret("a"), ret("b"))
    expect(r.passed).to be false
    expect(r.differences).to eq([ { "path" => "$", "kind" => "changed", "original" => "a", "migrated" => "b" } ])
  end

  it "reports int vs float as a type difference" do
    r = diff(ret(1), ret(1.0))
    expect(r.passed).to be false
    expect(r.differences.first).to include("kind" => "type", "original" => "int", "migrated" => "float")
  end

  it "reports missing and unexpected hash keys and array items with JSON paths" do
    r = diff(ret({ "a" => 1, "b" => [ 1, 2, 3 ] }), ret({ "a" => 1, "c" => 9, "b" => [ 1, 2 ] }))
    expect(paths(r)).to contain_exactly([ "$.b[2]", "missing" ], [ "$.c", "unexpected" ])
    r2 = diff(ret({ "k" => 1 }), ret({}))
    expect(paths(r2)).to eq([ [ "$.k", "missing" ] ])
    r3 = diff(ret([ 1 ]), ret([ 1, 2 ]))
    expect(paths(r3)).to eq([ [ "$[1]", "unexpected" ] ])
  end

  it "flags key order only for strategy exact" do
    a = ret({ "x" => 1, "y" => 2 })
    b = ret({ "y" => 2, "x" => 1 })
    expect(paths(diff(a, b, strategy: "exact"))).to eq([ [ "$", "order" ] ])
    expect(diff(a, b, strategy: "json_structural").passed).to be true
  end

  it "passes within float_tolerance and notes it" do
    r = diff(ret(1.0), ret(1.0005), float_tolerance: 0.001)
    expect(r.passed).to be true
    expect(r.notes).to include(a_string_matching(/float tolerance/))
    expect(diff(ret(1.0), ret(1.5), float_tolerance: 0.001).passed).to be false
  end

  describe "exceptions" do
    it "maps ValueError to ArgumentError" do
      r = diff(boom("ValueError"), boom("ArgumentError"))
      expect(r.passed).to be true
      expect(r.notes).to include("exception map: ValueError → ArgumentError")
      expect(diff(boom("ValueError"), boom("RuntimeError")).passed).to be false
    end

    it "matches wildcard Errno::* for OSError" do
      expect(diff(boom("OSError"), boom("Errno::EINVAL")).passed).to be true
      expect(diff(boom("OSError"), boom("RuntimeError")).passed).to be false
    end

    it "compares messages only when asked" do
      expect(diff(boom("ValueError", "a"), boom("ArgumentError", "b")).passed).to be true
      r = diff(boom("ValueError", "a"), boom("ArgumentError", "b"), compare_exception_messages: true)
      expect(paths(r)).to eq([ [ "exception.message", "changed" ] ])
    end

    it "fails when one side returns and the other raises" do
      expect(paths(diff(ret(1), boom("ValueError")))).to eq([ [ "outcome", "changed" ] ])
    end
  end

  it "fails on stdout difference and skips it with ignore_stdout" do
    a = ret(1, "stdout" => "hi\n")
    b = ret(1, "stdout" => "bye\n")
    expect(paths(diff(a, b))).to eq([ [ "stdout", "changed" ] ])
    r = diff(a, b, ignore_stdout: true)
    expect(r.passed).to be true
    expect(r.notes).to include(a_string_matching(/ignore_stdout/))
  end

  it "compares file effects by path and sha" do
    e = ->(path, sha) { { "path" => path, "sha256" => sha, "size" => 1 } }
    expect(paths(diff(ret(1, "effects" => [ e.("a", "1") ]), ret(1)))).to eq([ [ "effects.a", "missing" ] ])
    expect(paths(diff(ret(1), ret(1, "effects" => [ e.("a", "1") ])))).to eq([ [ "effects.a", "unexpected" ] ])
    expect(paths(diff(ret(1, "effects" => [ e.("a", "1") ]), ret(1, "effects" => [ e.("a", "2") ])))).to eq([ [ "effects.a", "changed" ] ])
    expect(diff(ret(1, "effects" => [ e.("a", "1") ]), ret(1, "effects" => [ e.("a", "1") ])).passed).to be true
  end

  it "applies regex_replace to both sides and notes it" do
    rules = [ { "pattern" => '\d{4}-\d{2}-\d{2}', "replacement" => "DATE" } ]
    r = diff(ret("on 2024-01-02"), ret("on 2025-03-04"), regex_replace: rules)
    expect(r.passed).to be true
    expect(r.notes).to include(a_string_matching(/regex normalizers/))
    expect(diff(ret("on 2024-01-02"), ret("on 2025-03-04")).passed).to be false
  end
end
