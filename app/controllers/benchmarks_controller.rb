class BenchmarksController < ApplicationController
  def index
    @executions = owned_executions.where(kind: "benchmark").includes(:migration_unit, :migration_attempt).recent.limit(100)
  end
end
