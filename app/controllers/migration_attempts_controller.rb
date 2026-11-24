class MigrationAttemptsController < ApplicationController
  def create
    unit = owned_units.find(params[:unit_id])
    attempt = Migration::SubmitAttempt.call(unit, current_user, code: params.require(:migration_attempt)[:code].to_s,
                                                                notes: params[:migration_attempt][:notes])
    redirect_to unit_path(unit), notice: "Attempt ##{attempt.number} saved. Replay it to validate."
  rescue ActiveRecord::RecordInvalid => e
    redirect_to unit_path(unit), alert: e.record.errors.full_messages.to_sentence
  end

  def show
    unit = owned_units.find(params[:unit_id])
    attempt = unit.migration_attempts.find(params[:id])
    send_data attempt.code, filename: "#{unit.name}_attempt_#{attempt.number}.rb", type: "text/x-ruby", disposition: "inline"
  end
end
