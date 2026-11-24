require "rails_helper"
require "rake"

RSpec.describe Projects::Detect do
  def detect(name) = described_class.call(Rails.root.join("spec/fixtures/repos", name))

  {
    "express" => [ "javascript", "Express", { "sequelize" => "ActiveRecord", "jest" => "rspec" } ],
    "django" => [ "python", "Django", { "celery" => "ActiveJob (+ solid_queue/sidekiq)" } ],
    "fastapi" => [ "python", "FastAPI", { "sqlalchemy" => "ActiveRecord", "pydantic" => "ActiveModel validations" } ],
    "laravel" => [ "php", "Laravel", { "guzzlehttp/guzzle" => "faraday gem" } ],
    "spring" => [ "java", "Spring Boot", { "spring-boot-starter-data-jpa" => "ActiveRecord" } ],
    "aspnet" => [ "csharp", "ASP.NET Core", {} ],
    "gin" => [ "go", "Gin", { "gorm.io/gorm" => "ActiveRecord" } ],
    "axum" => [ "rust", "Axum", { "serde" => "JSON (stdlib)" } ],
    "ktor" => [ "kotlin", "Ktor", {} ],
    "vapor" => [ "swift", "Vapor", {} ],
    "sinatra" => [ "ruby", "Sinatra", {} ]
  }.each do |repo, (language, framework, mappings)|
    it "detects #{framework} (#{language}) in the #{repo} fixture" do
      result = detect(repo)
      expect(result["primary_language"]).to eq(language)
      expect(result["frameworks"].map { |f| f["framework"] }).to include(framework)
      mappings.each do |dep, ruby|
        expect(result["dependencies"].find { |d| d["name"] == dep }&.dig("ruby_equivalent")).to eq(ruby)
      end
    end
  end

  it "marks only languages with an adapter as supported" do
    expect(detect("django")["languages"].first["adapter"]).to eq("supported")
    expect(detect("gin")["languages"].first["adapter"]).to eq("detected only")
  end

  it "skips vendored folders and never guesses unknown dependencies" do
    result = detect("fastapi")
    expect(result["languages"].map { |l| l["language"] }).not_to include("javascript") # node_modules skipped
    expect(detect("express")["dependencies"].find { |d| d["name"] == "express" }).to be_present
    expect(described_class::RUBY_EQUIVALENTS).not_to have_key("left-pad")
  end

  it "does not follow symlinks out of the repository" do
    Dir.mktmpdir do |dir|
      File.write(File.join(dir, "main.py"), "x = 1")
      begin
        File.symlink(Rails.root.join("app").to_s, File.join(dir, "linked"))
      rescue NotImplementedError, Errno::EPERM, Errno::EACCES
        skip "symlinks not permitted on this platform"
      end
      expect(described_class.call(dir)["languages"].map { |l| l["language"] }).to eq([ "python" ])
    end
  end

  it "detects the real sample repository" do
    result = described_class.call(Rails.root.join("samples/textkit_py"))
    expect(result["primary_language"]).to eq("python")
    expect(result["schema"]).to eq("portpilot.detect/v1")
  end
end

RSpec.describe LanguageAdapters do
  it "registers python with its sandbox capabilities" do
    expect(described_class.supported).to include("python", "javascript", "typescript")
    expect(described_class.supports?("python", "record")).to be(true)
    expect(described_class.supports?("go", "analyze")).to be(false)
  end

  it "refuses to build a sandbox for a language without an adapter" do
    expect { Sandbox.source("go") }.to raise_error(Sandbox::Unavailable, /no go adapter/)
  end
end

RSpec.describe "portpilot rake tasks" do
  before(:all) do
    Rails.application.load_tasks unless Rake::Task.task_defined?("portpilot:detect")
  end

  it "prints detection JSON for a path" do
    Rake::Task["portpilot:detect"].reenable
    expect { Rake::Task["portpilot:detect"].invoke("spec/fixtures/repos/axum") }
      .to output(/"framework": "Axum"/).to_stdout
  end

  it "lists adapters" do
    Rake::Task["portpilot:languages"].reenable
    expect { Rake::Task["portpilot:languages"].invoke }.to output(/python .*analyze, record/).to_stdout
  end
end
