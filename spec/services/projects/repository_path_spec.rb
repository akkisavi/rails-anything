require "rails_helper"

RSpec.describe Projects::RepositoryPath do
  it "accepts a folder under the root" do
    expect(described_class.resolve("textkit_py")).to eq(Rails.root.join("samples/textkit_py").realpath)
  end

  [ "../", "../../etc", "textkit_py/../../app", "nope_missing", "bad\0path", "", "textkit_py/textkit.py" ].each do |bad|
    it "rejects #{bad.inspect}" do
      expect { described_class.resolve(bad) }.to raise_error(described_class::Invalid)
    end
  end

  it "rejects an absolute path outside the root" do
    expect { described_class.resolve(Rails.root.join("app").to_s) }.to raise_error(described_class::Invalid, /inside/)
  end
end
