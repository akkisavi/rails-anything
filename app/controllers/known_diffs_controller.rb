# Accepting a difference is an explicit, reasoned, audited decision about one exact input and result.
class KnownDiffsController < ApplicationController
  def create
    comparison = owned_comparisons.includes(execution: :migration_unit).find(params.require(:comparison_id))
    unit = comparison.execution.migration_unit
    reason = params[:reason].to_s.strip
    if comparison.passed || comparison.execution.kind != "replay"
      return redirect_to(comparison.execution, alert: "Only failing replay cases can be accepted as known diffs.")
    end

    known = unit.known_diffs.create!(user: current_user, args: comparison.input["args"],
                                     kwargs: comparison.input["kwargs"].presence || {},
                                     actual: KnownDiff.observable(comparison.migrated), reason: reason)
    AuditLog.record!(project: unit.project, user: current_user, action: "known_diff.accepted", subject: known,
                     case: comparison.position, reason: reason.truncate(200))
    redirect_to comparison.execution, notice: "Accepted as known diff ##{known.id}. Replay to apply it."
  rescue ActiveRecord::RecordInvalid => e
    redirect_to comparison.execution, alert: e.record.errors.full_messages.to_sentence
  end

  def destroy
    unit = owned_units.find(params[:unit_id])
    known = unit.known_diffs.find(params[:id])
    known.destroy!
    AuditLog.record!(project: unit.project, user: current_user, action: "known_diff.removed", subject: unit,
                     known_diff: known.id, reason: known.reason.truncate(200))
    redirect_to unit_path(unit), notice: "Known diff removed.", status: :see_other
  end
end
