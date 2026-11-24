class PlannerController < ApplicationController
  def index
    @units = owned_units.includes(:project).by_priority
    @units = @units.where(project_id: params[:project_id]) if params[:project_id].present?
    @units = @units.where(risk: params[:risk]) if MigrationUnit::RISKS.include?(params[:risk])
    @units = @units.where(status: params[:status]) if MigrationUnit::STATUSES.include?(params[:status])
  end
end
