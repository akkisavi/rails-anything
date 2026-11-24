# Runs one Execution. Idempotent: Execution#claim! only succeeds once, so a retried or
# duplicated job never runs the same work twice.
class ExecutionJob < ApplicationJob
  queue_as :executions

  SERVICES = {
    "analyze" => "Projects::Analyze", "record" => "Recordings::Capture", "replay" => "Recordings::Replay",
    "fuzz" => "Fuzz::Run", "benchmark" => "Benchmarks::Runner"
  }.freeze

  def perform(execution_id)
    execution = Execution.find_by(id: execution_id)
    return unless execution&.claim!

    execution.broadcast_progress
    SERVICES.fetch(execution.kind).constantize.call(execution)
  rescue StandardError => e
    Rails.logger.error("[execution #{execution_id}] #{e.class}: #{e.message}\n#{e.backtrace&.first(8)&.join("\n")}")
    execution&.finish!("failed", error: "Internal error: #{e.class}: #{e.message.truncate(300)}") if execution&.reload&.active?
    raise if Rails.env.test?
  end
end
