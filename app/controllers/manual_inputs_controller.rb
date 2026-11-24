# Manually supplied inputs. They are recorded (with real outputs) on the next recording run.
class ManualInputsController < ApplicationController
  MAX_INPUTS = 200

  before_action { @unit = owned_units.find(params[:unit_id]) }

  def create
    args = JSON.parse(params.require(:args))
    kwargs = JSON.parse(params[:kwargs].presence || "{}")
    raise ArgumentError, "args must be a JSON array" unless args.is_a?(Array)
    raise ArgumentError, "kwargs must be a JSON object" unless kwargs.is_a?(Hash)

    inputs = Array(@unit.manual_inputs)
    raise ArgumentError, "at most #{MAX_INPUTS} saved inputs" if inputs.size >= MAX_INPUTS

    @unit.update!(manual_inputs: inputs + [ { "args" => args, "kwargs" => kwargs, "origin" => "manual" } ])
    redirect_to unit_path(@unit), notice: "Input saved. It will be recorded on the next recording run."
  rescue JSON::ParserError, ArgumentError => e
    redirect_to unit_path(@unit), alert: "Invalid input: #{e.message.truncate(150)}"
  end

  def destroy
    inputs = Array(@unit.manual_inputs)
    inputs.delete_at(params[:id].to_i)
    @unit.update!(manual_inputs: inputs)
    redirect_to unit_path(@unit), notice: "Input removed.", status: :see_other
  end
end
