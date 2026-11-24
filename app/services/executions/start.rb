module Executions
  # Validates preconditions, creates the Execution, audits the request and enqueues the job.
  class Start
    class Invalid < StandardError; end

    SETTINGS = {
      "record" => %w[generate_count seed], "fuzz" => %w[count seed duration_seconds],
      "benchmark" => %w[iterations], "replay" => [], "analyze" => []
    }.freeze

    def self.call(...) = new(...).call

    def initialize(project:, user:, kind:, unit: nil, settings: {})
      @project = project
      @user = user
      @kind = kind.to_s
      @unit = unit
      @settings = settings.to_h.slice(*SETTINGS.fetch(@kind, [])).transform_values { |v| Integer(v.to_s, exception: false) }.compact
    end

    def call
      validate!
      running = @project.executions.active.find_by(kind: @kind, migration_unit: @unit)
      return running if running # idempotent: a double click doesn't start a second run

      execution = @project.executions.create!(
        kind: @kind, user: @user, migration_unit: @unit, settings: @settings,
        migration_attempt: needs_attempt? ? @unit.current_attempt : nil,
        recording: %w[replay benchmark].include?(@kind) ? @unit.current_recording : nil
      )
      AuditLog.record!(project: @project, user: @user, action: "execution.requested", subject: execution,
                       kind: @kind, unit: @unit&.qualified_name, settings: @settings)
      ExecutionJob.perform_later(execution.id)
      execution
    end

    private

    def needs_attempt? = %w[replay fuzz benchmark].include?(@kind)

    def validate!
      raise Invalid, "unknown execution kind" unless Execution::KINDS.include?(@kind)
      return if @kind == "analyze"

      raise Invalid, "a migration unit is required" unless @unit
      raise Invalid, "#{@unit.qualified_name} can't be recorded yet: #{@unit.kind}s in #{@project.project_type} projects are not supported" unless @unit.recordable?
      raise Invalid, "submit a Ruby implementation first" if needs_attempt? && @unit.current_attempt.nil?
      raise Invalid, "record behaviour first" if %w[replay benchmark].include?(@kind) && @unit.current_recording.nil?
    end
  end
end
