module Recordings
  # Executes the ORIGINAL implementation in the sandbox and stores what it did as fixtures.
  # Each case is run twice by the harness; cases whose behaviour differs are marked unstable
  # and are not required for the gate.
  class Capture < ExecutionService
    DEFAULT_GENERATED = 12

    private

    def perform
      raise Failed, "#{unit.qualified_name} is not recordable yet (#{unit.kind} in a #{project.project_type} project)" unless unit.recordable?

      generate = { count: settings.fetch("generate_count", DEFAULT_GENERATED).to_i.clamp(0, 500),
                   seed: settings.fetch("seed", execution.id).to_i, mode: "edge" }
      inputs = Array(unit.manual_inputs).map { |i| i.slice("args", "kwargs", "origin") }
      execution.stage!("Recording #{inputs.size} saved + #{generate[:count]} generated cases (seed #{generate[:seed]})")

      cases = []
      environment = { "sandbox" => Sandbox::Bwrap::NAME, "platform" => "linux" }
      sandboxed(Sandbox.source(project.source_language), label: "record", mounts: { src: project.source_root },
                                request: ->(_) { { command: "record", module_file: unit.file_path, function: unit.name,
                                                   cases: inputs, generate: generate } }) do |event|
        case event["event"]
        when "plan"
          environment["runtime"] = event["runtime"]
          execution.progress!(total: event["total"])
        when "case"
          cases << event
          execution.progress!(completed: cases.size)
        end
      end

      recording = store(cases, environment, generate)
      unit.advance_status!("recorded")
      { "recording_id" => recording.id, "cases" => cases.size, "unstable" => recording.unstable_count,
        "seed" => generate[:seed] }
    end

    def store(cases, environment, generate)
      ApplicationRecord.transaction do
        recording = unit.recordings.create!(execution: execution, format_version: ::Recording::FORMAT_VERSION,
                                            source_digest: unit.source_digest, case_count: cases.size,
                                            unstable_count: cases.count { |c| !c["stable"] },
                                            environment: environment.merge("seed" => generate[:seed]))
        cases.each_with_index do |c, i|
          recording.test_cases.create!(
            position: i + 1, origin: c["origin"].presence_in(TestCase::ORIGINS) || "generated",
            args: c["args"], kwargs: c["kwargs"].presence || {}, stable: c["stable"], required: c["stable"],
            duration_us: c["duration_us"], expected: c.slice("outcome", "stdout", "stderr", "effects")
          )
        end
        recording.fixture.attach(io: StringIO.new(Fixture.dump(recording)), filename: "#{unit.name}.recording.jsonl",
                                 content_type: "application/jsonl")
        recording
      end
    end
  end
end
