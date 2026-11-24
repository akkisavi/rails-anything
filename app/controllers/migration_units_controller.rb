class MigrationUnitsController < ApplicationController
  before_action :set_unit

  def show
    @project = @unit.project
    @gate = Migration::Gate.new(@unit)
  end

  def update
    @unit.update!(compatibility: CompatibilityParams.parse(params.require(:compatibility)))
    redirect_to unit_path(@unit), notice: "Compatibility settings saved."
  rescue CompatibilityParams::Invalid => e
    redirect_to unit_path(@unit), alert: e.message
  end

  def approve
    Migration::Approve.call(@unit, current_user)
    redirect_to unit_path(@unit), notice: "Approved. Routing is still on the original until you change it."
  rescue Migration::NotAllowed => e
    redirect_to unit_path(@unit), alert: e.message
  end

  def set_routing
    Migration::SetRouting.call(@unit, params.require(:routing), current_user)
    redirect_to unit_path(@unit), notice: "Routing set to #{@unit.routing}."
  rescue Migration::NotAllowed => e
    redirect_to unit_path(@unit), alert: e.message
  end

  def rollback
    Migration::Rollback.call(@unit, current_user, reason: params[:reason])
    redirect_to unit_path(@unit), notice: "Rolled back to the original implementation."
  end

  private

  def set_unit
    @unit = owned_units.find(params[:id])
  end

  # Parses and validates the compatibility form. Bad regex/JSON is rejected, never stored.
  module CompatibilityParams
    class Invalid < StandardError; end

    def self.parse(raw)
      map = JSON.parse(raw[:exception_map].presence || "{}")
      rules = JSON.parse(raw[:regex_replace].presence || "[]")
      raise Invalid, "Exception map must be a JSON object of strings" unless map.is_a?(Hash) && map.all? { |k, v| k.is_a?(String) && v.is_a?(String) }
      raise Invalid, "Normalizers must be a JSON array of {pattern, replacement}" unless rules.is_a?(Array) && rules.all? { |r| r.is_a?(Hash) && r["pattern"].is_a?(String) }

      rules.each { |r| Regexp.new(r["pattern"]) }
      {
        "strategy" => raw[:strategy].presence_in(%w[exact json_structural]) || "exact",
        "float_tolerance" => raw[:float_tolerance].presence&.then { |v| Float(v) },
        "compare_exception_messages" => raw[:compare_exception_messages] == "1",
        "ignore_stdout" => raw[:ignore_stdout] == "1",
        "require_fuzz" => raw[:require_fuzz] == "1",
        "fuzz_min_pass_rate" => Float(raw[:fuzz_min_pass_rate].presence || "1.0").clamp(0.0, 1.0),
        "max_slowdown" => raw[:max_slowdown].presence&.then { |v| Float(v) },
        "exception_map" => map,
        "regex_replace" => rules.map { |r| { "pattern" => r["pattern"], "replacement" => r["replacement"].to_s } }
      }
    rescue JSON::ParserError, ArgumentError, RegexpError => e
      raise Invalid, "Invalid settings: #{e.message.truncate(200)}"
    end
  end
end
