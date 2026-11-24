require "rails_helper"

RSpec.describe "Access and controllers", type: :request do
  let(:owner) { create(:user) }
  let(:other) { create(:user) }
  let(:project) { create(:project, user: owner) }
  let(:unit) { create(:migration_unit, project: project) }
  let(:execution) { project.executions.create!(kind: "record", migration_unit: unit) }
  let(:task) { AgentTask.create!(migration_unit: unit, agent: "codex", markdown: "# Task\n", payload: { "a" => 1 }) }

  it "requires authentication" do
    get projects_path
    expect(response).to redirect_to(new_user_session_path)
  end

  describe "authorization" do
    before { sign_in other }

    it "returns 404 for another user's project, unit, execution and agent task" do
      [ project_path(project), unit_path(unit), execution_path(execution), agent_task_path(task) ].each do |path|
        get path
        expect(response).to have_http_status(:not_found), "expected 404 for #{path}"
      end
    end

    it "does not list another user's projects" do
      project
      get projects_path
      expect(response.body).not_to include(project.name)
    end
  end

  describe "as the owner" do
    before { sign_in owner }

    it "re-renders 422 for a traversal repository_path" do
      post projects_path, params: { project: { name: "Evil", repository_path: "../" } }
      expect(response).to have_http_status(:unprocessable_entity)
      expect(Project.where(name: "Evil")).not_to exist
    end

    it "creates a project for a valid path" do
      post projects_path, params: { project: { name: "Good", repository_path: "textkit_py" } }
      expect(response).to redirect_to(project_path(Project.find_by!(name: "Good")))
    end

    it "serves agent tasks as .md and .json" do
      get agent_task_path(task, format: :md)
      expect(response.media_type).to eq("text/markdown")
      expect(response.body).to eq("# Task\n")
      get agent_task_path(task, format: :json)
      expect(response.media_type).to eq("application/json")
      expect(JSON.parse(response.body)).to eq("a" => 1)
    end

    it "rejects an invalid regex normalizer without persisting" do
      bad = [ { "pattern" => "(unclosed", "replacement" => "" } ].to_json
      patch unit_path(unit), params: { compatibility: { strategy: "exact", regex_replace: bad } }
      expect(response).to redirect_to(unit_path(unit))
      expect(flash[:alert]).to match(/Invalid settings/)
      expect(unit.reload.compatibility).to be_nil
    end

    it "persists valid compatibility settings" do
      patch unit_path(unit), params: { compatibility: { strategy: "json_structural", float_tolerance: "0.01" } }
      expect(flash[:notice]).to be_present
      expect(unit.reload.compatibility).to include("strategy" => "json_structural", "float_tolerance" => 0.01)
    end
  end
end
