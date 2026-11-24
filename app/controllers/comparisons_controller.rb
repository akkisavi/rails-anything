class ComparisonsController < ApplicationController
  def show
    @comparison = owned_comparisons.find(params[:id])
  end

  # Adds a fuzz-discovered input to the permanent suite. It is re-recorded against the original
  # on the next recording run; until then the fuzz run's original outcome is appended to the current recording.
  def promote
    comparison = owned_comparisons.find(params[:id])
    unit = comparison.execution.migration_unit
    recording = unit.current_recording
    ApplicationRecord.transaction do
      unit.update!(manual_inputs: Array(unit.manual_inputs) + [ comparison.input.merge("origin" => "fuzz") ])
      if recording && !unit.recording_stale?
        recording.test_cases.create!(position: recording.test_cases.maximum(:position).to_i + 1, origin: "fuzz",
                                     args: comparison.input["args"], kwargs: comparison.input["kwargs"] || {},
                                     expected: comparison.original, stable: comparison.required, required: comparison.required)
        recording.update!(case_count: recording.test_cases.count)
      end
      AuditLog.record!(project: unit.project, user: current_user, action: "fuzz_case.promoted", subject: comparison)
    end
    redirect_to comparison.execution, notice: "Added to the permanent suite. Replay to check it."
  end
end
