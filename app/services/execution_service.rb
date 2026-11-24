# Base class for work done on behalf of an Execution inside a background job.
# Subclasses implement #perform and use #sandboxed to run harness commands with
# streamed logs, cancellation and failure handling.
class ExecutionService
  class Failed < StandardError; end
  class Cancelled < StandardError; end

  def self.call(execution) = new(execution).call

  attr_reader :execution

  def initialize(execution)
    @execution = execution
  end

  def call
    summary = perform
    execution.finish!("succeeded", summary: summary)
    after_success
  rescue Cancelled
    execution.finish!("cancelled")
  rescue Failed, Sandbox::Unavailable, Projects::RepositoryPath::Invalid => e
    execution.finish!("failed", error: e.message)
  end

  private

  def after_success; end

  def unit = execution.migration_unit
  def project = execution.project
  def settings = execution.settings_hash

  def sandboxed(sandbox, label:, mounts:, request:, timeout: Sandbox.settings.sandbox_timeout)
    execution.update!(sandbox: [ execution.sandbox, sandbox.name ].compact.uniq.join(" + "))
    execution.log!("#{label}: starting in #{sandbox.name}")
    fatal = nil
    result = sandbox.run(mounts: mounts, request: request, timeout: timeout,
                         cancel: -> { execution.cancellation_requested? }) do |event|
      case event["event"]
      when "log" then execution.log!("#{label}: #{event['message']}")
      when "fatal" then fatal = event["message"]
      else yield event
      end
    end
    raise Cancelled if result.cancelled
    raise Failed, "#{label} timed out after #{timeout}s" if result.timed_out
    raise Failed, "#{label}: #{fatal}" if fatal
    unless result.success?
      raise Failed, "#{label} exited with status #{result.exit_status}: #{result.stderr.lines.last(6).join.strip}"
    end

    result
  end
end
