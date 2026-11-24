# Demo account and project. Seeds create no results: run analysis/recording from the UI to get real data.
# Test credentials for local development only.
user = User.find_or_create_by!(email: "demo@portpilot.test") do |u|
  u.password = "portpilot-demo"
end

user.projects.find_or_create_by!(name: "textkit (demo)") do |p|
  p.description = "Small Python text utilities with pure functions, exceptions, file writes and a network call."
  p.repository_path = "textkit_py"
  p.source_language = "python"
  p.target_runtime = "ruby"
  p.project_type = "library"
end

puts "Seeded demo@portpilot.test (password: portpilot-demo) with project 'textkit (demo)'."
