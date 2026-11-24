module Projects
  # Runs the language adapter's static analysis inside the sandbox and stores the report.
  class Analyze < ExecutionService
    private

    def perform
      project.update!(analysis_status: "running")
      files = []
      units = []
      execution.stage!("Detecting languages, frameworks and dependencies")
      detection = Projects::Detect.call(project.source_root)
      project.update!(metadata: (project.metadata || {}).merge("detection" => detection))
      execution.log!("detected: #{detection['languages'].map { |l| "#{l['language']} (#{l['files']})" }.join(', ').presence || 'no known languages'}; " \
                     "frameworks: #{detection['frameworks'].map { |f| f['framework'] }.join(', ').presence || 'none'}")
      execution.stage!("Parsing source files with the #{project.source_language} adapter")
      sandboxed(Sandbox.source(project.source_language), label: "analyze", mounts: { src: project.source_root },
                                request: ->(_paths) { { command: "analyze" } }) do |event|
        case event["event"]
        when "file" then files << event.except("event")
        when "unit" then units << event.except("event")
        end
      end

      execution.stage!("Planning #{units.size} migration units")
      analysis = nil
      ApplicationRecord.transaction do
        analysis = project.analyses.create!(execution: execution, report: build_report(files, units),
                                            files_count: files.size, units_count: units.size)
        Migration::Planner.new(project, analysis).call(units)
        project.update!(analysis_status: "analyzed")
      end
      execution.progress!(completed: units.size, total: units.size)
      { "files" => files.size, "units" => units.size, "analysis_id" => analysis.id }
    ensure
      project.update!(analysis_status: "failed") if project.analysis_status == "running"
    end

    def build_report(files, units)
      effects = units.flat_map { |u| u["side_effects"] }.tally
      {
        "adapter" => "python-ast/v1",
        "files" => files,
        "totals" => { "files" => files.size, "loc" => files.sum { |f| f["loc"].to_i },
                      "functions" => units.count { |u| u["kind"] == "function" },
                      "methods" => units.count { |u| u["kind"] == "method" } },
        "side_effects" => effects,
        "risky" => units.select { |u| u["complexity"].to_i >= 8 || (u["side_effects"] & %w[network database process]).any? }
                        .map { |u| u["qualified_name"] },
        "perf_hints" => units.select { |u| u["perf_hints"].present? }
                             .map { |u| { "unit" => u["qualified_name"], "hints" => u["perf_hints"] } }
      }
    end
  end
end
