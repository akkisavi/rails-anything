module Recordings
  # Serialises a recording to the versioned JSONL fixture format (docs/architecture.md section 4).
  module Fixture
    def self.dump(recording)
      unit = recording.migration_unit
      header = { format: recording.format_version, unit: unit.qualified_name, function: unit.name,
                 source_file: unit.file_path, source_digest: recording.source_digest,
                 recorded_at: recording.created_at&.utc&.iso8601, environment: recording.environment }
      lines = [ header ] + recording.test_cases.map do |tc|
        { id: tc.position, origin: tc.origin, args: tc.args, kwargs: tc.kwargs, required: tc.required,
          stable: tc.stable, duration_us: tc.duration_us }.merge(tc.expected.symbolize_keys)
      end
      lines.map { |l| JSON.generate(l) }.join("\n") + "\n"
    end
  end
end
