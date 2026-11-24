module Dashboard
  # Aggregates for the overview page. Every number comes from stored executions/units; nothing is estimated.
  class Stats
    ACTIVE_STATUSES = %w[recorded task_generated implemented validated].freeze

    def initialize(user)
      @user = user
      @projects = user.projects
      @units = MigrationUnit.where(project: @projects)
      @executions = Execution.where(project: @projects)
    end

    def total_projects = @projects.count
    def status_counts = @units.group(:status).count
    def active_migrations = @units.where(status: ACTIVE_STATUSES).count
    def completed_units = @units.where(status: "approved").count
    def pending_units = @units.where(status: "pending").count
    def total_units = @units.count
    def active_executions = @executions.active.includes(:migration_unit).recent.limit(5)
    def recent_activity = AuditLog.where(project: @projects).includes(:user, :project).order(created_at: :desc).limit(12)

    # Latest succeeded replay per unit (current attempt evidence only).
    def latest_replays
      @latest_replays ||= begin
        ids = @executions.where(kind: "replay", status: "succeeded").group(:migration_unit_id).maximum(:id).values
        Execution.where(id: ids).includes(:migration_unit).to_a
      end
    end

    def comparison_totals
      @comparison_totals ||= Comparison.where(execution_id: latest_replays.map(&:id)).group(:passed).count
    end

    def pass_rate
      total = comparison_totals.values.sum
      total.zero? ? nil : (comparison_totals.fetch(true, 0) * 100.0 / total).round(1)
    end

    def failed_comparisons = comparison_totals.fetch(false, 0)

    def benchmark_results
      ids = @executions.where(kind: "benchmark", status: "succeeded").group(:migration_unit_id).maximum(:id).values
      Execution.where(id: ids).includes(:migration_unit).select { |e| e.summary_hash["ratio"] }
    end

    def daily_executions(days = 14)
      counts = @executions.where(created_at: days.days.ago.beginning_of_day..).group("DATE(created_at)", :status).count
      (0...days).map do |offset|
        date = (days - 1 - offset).days.ago.to_date
        { date: date, succeeded: counts.fetch([ date, "succeeded" ], 0), failed: counts.fetch([ date, "failed" ], 0),
          other: counts.select { |(d, s), _| d == date && !%w[succeeded failed].include?(s) }.values.sum }
      end
    end
  end
end
