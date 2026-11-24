class AgentTasksController < ApplicationController
  def index
    @agent_tasks = owned_agent_tasks.includes(migration_unit: :project).order(created_at: :desc).limit(200)
  end

  def show
    @agent_task = owned_agent_tasks.find(params[:id])
    respond_to do |format|
      format.html
      format.md { send_data @agent_task.markdown, filename: "#{file_stem}.md", type: "text/markdown" }
      format.json { send_data JSON.pretty_generate(@agent_task.payload), filename: "#{file_stem}.json", type: "application/json" }
    end
  end

  def create
    unit = owned_units.find(params[:unit_id])
    agent = params.require(:agent)
    return redirect_to(unit_path(unit), alert: "Unknown agent") unless AgentTask::AGENTS.key?(agent)

    redirect_to Migration::GenerateAgentTask.call(unit, agent: agent, user: current_user)
  end

  private

  def file_stem = "portpilot-#{@agent_task.migration_unit.name}-#{@agent_task.agent}-#{@agent_task.id}"
end
