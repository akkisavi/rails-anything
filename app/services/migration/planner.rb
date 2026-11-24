module Migration
  # Turns analyzer output into MigrationUnits with risk, complexity and a priority score.
  # Priority favours feasible, low-risk leaf functions first, plus measured/flagged hot paths.
  class Planner
    HIGH_RISK_EFFECTS = %w[network database process global_state nondeterminism].freeze
    MEDIUM_RISK_EFFECTS = %w[filesystem environment].freeze

    def initialize(project, analysis)
      @project = project
      @analysis = analysis
    end

    def call(unit_payloads)
      units = unit_payloads.map { |payload| upsert(payload) }
      Waves.call(@project)
      units
    end

    def self.assess(payload)
      effects = Array(payload["side_effects"])
      complexity = payload["complexity"].to_i
      deps = Array(payload["internal_deps"])
      reasons = []

      risk =
        if (effects & HIGH_RISK_EFFECTS).any? || complexity >= 10 || payload["kind"] == "method"
          reasons << "high risk: #{(effects & HIGH_RISK_EFFECTS).join(', ').presence || 'complexity/method'}"
          "high"
        elsif (effects & MEDIUM_RISK_EFFECTS).any? || complexity >= 5 || deps.any?
          reasons << "medium risk: #{((effects & MEDIUM_RISK_EFFECTS) + (deps.any? ? [ 'internal dependencies' ] : [])).join(', ').presence || 'complexity'}"
          "medium"
        else
          "low"
        end

      score = 50
      score += { "low" => 20, "medium" => 0, "high" => -25 }.fetch(risk)
      score -= 2 * complexity
      score += deps.empty? ? 10 : -5 * deps.size
      if Array(payload["perf_hints"]).any?
        score += 15
        reasons << "static performance hint"
      end
      reasons << "leaf function (no internal dependencies)" if deps.empty?
      reasons << "methods are analyzed but not yet recordable" if payload["kind"] == "method"
      { risk: risk, priority: score.clamp(0, 100), reasons: reasons }
    end

    private

    def upsert(payload)
      assessment = self.class.assess(payload)
      unit = @project.migration_units.find_or_initialize_by(qualified_name: payload["qualified_name"])
      unit.assign_attributes(
        analysis: @analysis, name: payload["name"], kind: payload["kind"], file_path: payload["file"],
        line_start: payload["line_start"], line_end: payload["line_end"],
        signature: { "params" => payload["params"], "returns" => payload["returns"], "is_async" => payload["is_async"] },
        docstring: payload["docstring"], source_code: payload["source"], source_digest: payload["digest"],
        dependencies: { "internal" => payload["internal_deps"], "calls" => payload["calls"],
                        "planning" => assessment[:reasons] },
        side_effects: payload["side_effects"], perf_hints: payload["perf_hints"], raise_lines: payload["raise_lines"],
        complexity: payload["complexity"], loc: payload["loc"], risk: assessment[:risk], priority: assessment[:priority]
      )
      unit.save!
      unit
    end
  end
end
