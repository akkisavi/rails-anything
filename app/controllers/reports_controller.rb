class ReportsController < ApplicationController
  def index
    @analyses = Analysis.joins(:project).where(projects: { user_id: current_user.id }).includes(:project)
                        .order(created_at: :desc).limit(100)
  end

  def show
    @analysis = Analysis.joins(:project).where(projects: { user_id: current_user.id }).find(params[:id])
    @units = @analysis.project.migration_units.where(analysis: @analysis).by_priority
  end
end
