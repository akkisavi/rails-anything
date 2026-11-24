class ApplicationController < ActionController::Base
  allow_browser versions: :modern
  before_action :authenticate_user!

  rescue_from ActiveRecord::RecordNotFound, with: -> { head :not_found }

  private

  # Every lookup goes through the signed-in user's projects, so other users' data is a 404.
  def owned_projects = current_user.projects
  def owned_units = MigrationUnit.joins(:project).where(projects: { user_id: current_user.id })
  def owned_executions = Execution.joins(:project).where(projects: { user_id: current_user.id })
  def owned_recordings = Recording.joins(migration_unit: :project).where(projects: { user_id: current_user.id })
  def owned_agent_tasks = AgentTask.joins(migration_unit: :project).where(projects: { user_id: current_user.id })
  def owned_comparisons = Comparison.joins(execution: :project).where(projects: { user_id: current_user.id })
end
