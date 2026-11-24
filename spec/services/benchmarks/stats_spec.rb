require "rails_helper"

RSpec.describe Benchmarks::Stats do
  it "omits p95 below 20 samples and p99 below 100" do
    d = described_class.describe((1..19).to_a)
    expect(d["p95_ns"]).to be_nil
    expect(d["p99_ns"]).to be_nil
  end

  it "reports p95 at 20 samples and p99 at 100" do
    expect(described_class.describe((1..20).to_a)).to include("p95_ns" => 19, "p99_ns" => nil)
    expect(described_class.describe((1..100).to_a)).to include("p95_ns" => 95, "p99_ns" => 99)
  end

  it "uses nearest-rank percentiles" do
    s = [ 10, 20, 30, 40, 50 ]
    expect(described_class.percentile(s, 50)).to eq(30)
    expect(described_class.percentile(s, 100)).to eq(50)
    expect(described_class.percentile(s, 1)).to eq(10)
  end

  it "describes basic stats and handles empty input" do
    expect(described_class.describe([ 30, 10, 20 ])).to include("samples" => 3, "min_ns" => 10, "max_ns" => 30, "mean_ns" => 20, "median_ns" => 20)
    expect(described_class.describe([ nil ])).to eq("samples" => 0)
  end

  it "computes the geometric mean of positive values" do
    expect(described_class.geometric_mean([ 1, 4, 16 ])).to be_within(1e-9).of(4.0)
    expect(described_class.geometric_mean([ 0, -1 ])).to be_nil
  end
end
