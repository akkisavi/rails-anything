FactoryBot.define do
  factory :project do
    user
    sequence(:name) { |n| "Project #{n}" }
    repository_path { "textkit_py" }
  end

  factory :migration_unit do
    project
    sequence(:name) { |n| "func#{n}" }
    qualified_name { "textkit.#{name}" }
    file_path { "textkit.py" }
    source_digest { "sha256:abc" }
    raise_lines { [] }
  end

  factory :recording do
    migration_unit
    format_version { Recording::FORMAT_VERSION }
    source_digest { migration_unit.source_digest }
  end

  factory :test_case do
    recording
    sequence(:position)
    args { [ 1 ] }
    expected { { "outcome" => { "kind" => "return", "value" => 1 } } }
  end
end
