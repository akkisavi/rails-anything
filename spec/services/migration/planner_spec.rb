require "rails_helper"

RSpec.describe Migration::Planner, ".assess" do
  def assess(**p) = described_class.assess({ "kind" => "function", "complexity" => 1, "side_effects" => [], "internal_deps" => [] }.merge(p.stringify_keys))

  it "rates network effects high risk" do
    expect(assess(side_effects: [ "network" ])[:risk]).to eq("high")
  end

  it "rates filesystem effects medium risk" do
    expect(assess(side_effects: [ "filesystem" ])[:risk]).to eq("medium")
  end

  it "rates a pure leaf low and ranks it above a high-risk unit" do
    low = assess
    high = assess(side_effects: [ "network" ])
    expect(low[:risk]).to eq("low")
    expect(low[:priority]).to be > high[:priority]
  end
end
