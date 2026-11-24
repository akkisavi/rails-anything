class ExecutionsController < ApplicationController
  def show
    @execution = owned_executions.includes(:migration_unit, :project).find(params[:id])
    @comparisons = @execution.comparisons.includes(:test_case)
    @comparisons = @comparisons.failing if params[:filter] == "failing"
  end

  def create
    unit = owned_units.find(params[:unit_id])
    execution = Executions::Start.call(project: unit.project, user: current_user, unit: unit, kind: params.require(:kind),
                                       settings: params.fetch(:settings, {}).permit(*Executions::Start::SETTINGS.values.flatten.uniq).to_h)
    redirect_to execution
  rescue Executions::Start::Invalid => e
    redirect_to unit_path(unit), alert: e.message
  end

  def cancel
    execution = owned_executions.find(params[:id])
    if execution.request_cancel!
      AuditLog.record!(project: execution.project, user: current_user, action: "execution.cancel_requested", subject: execution)
    end
    redirect_to execution, notice: "Cancellation requested."
  end
end
