class DifferentialTestsController < ApplicationController
  def index
    @executions = owned_executions.where(kind: %w[replay fuzz]).includes(:migration_unit, :migration_attempt).recent.limit(100)
  end
end
