require "rails_helper"

RSpec.describe "Workflow", :sandbox, type: :system do
  let(:user) { create(:user, email: "dev@example.com", password: "password123") }
  let!(:project) { create(:project, user: user, name: "Textkit") }

  it "signs in, runs analysis and lists the units" do
    visit new_user_session_path
    fill_in "Email", with: user.email
    fill_in "Password", with: "password123"
    click_button "Sign in"

    visit project_path(project)
    perform_enqueued_jobs { click_button "Run analysis" }

    visit project_path(project, tab: "units")
    expect(page).to have_content("slugify")
    expect(page).to have_content("fetch_title")
    expect(project.reload.migration_units.count).to eq(8)
  end
end
