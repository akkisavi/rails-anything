module Migration
  # Builds an agent-agnostic migration brief (Markdown + JSON). PortPilot does not translate code:
  # the agent or developer writes the Ruby, PortPilot validates it independently.
  class GenerateAgentTask
    CASE_LIMIT = 40
    SCHEMA = "portpilot.agent-task/v1".freeze

    def self.call(unit, agent:, user:) = new(unit, agent).create!(user)

    def initialize(unit, agent)
      @unit = unit
      @agent = agent
      @recording = unit.current_recording
    end

    def create!(user)
      payload = build_payload
      task = @unit.agent_tasks.create!(agent: @agent, user: user, recording: @recording, payload: payload,
                                       markdown: Markdown.render(payload))
      @unit.advance_status!("task_generated") if @recording
      AuditLog.record!(project: @unit.project, user: user, action: "agent_task.generated", subject: task, agent: @agent)
      task
    end

    private

    def build_payload
      cases = @recording ? @recording.test_cases.limit(CASE_LIMIT).to_a : []
      settings = @unit.compatibility_settings
      {
        "schema" => SCHEMA,
        "agent" => @agent,
        "unit" => { "qualified_name" => @unit.qualified_name, "file" => @unit.file_path,
                    "lines" => [ @unit.line_start, @unit.line_end ], "signature" => @unit.signature_text,
                    "params" => @unit.params, "returns" => @unit.signature&.dig("returns"), "docstring" => @unit.docstring,
                    "risk" => @unit.risk, "complexity" => @unit.complexity },
        "original_source" => @unit.source_code,
        "dependencies" => { "internal" => Array(@unit.dependencies&.dig("internal")),
                            "calls" => Array(@unit.dependencies&.dig("calls")) },
        "side_effects" => Array(@unit.side_effects),
        "recording" => @recording && { "format" => @recording.format_version, "cases_total" => @recording.case_count,
                                       "cases_included" => cases.size, "source_digest" => @recording.source_digest },
        "cases" => cases.map { |tc| { "id" => tc.position, "args" => tc.args, "kwargs" => tc.kwargs, "required" => tc.required }.merge(tc.expected) },
        "expected_exceptions" => cases.select(&:raises?).map { |tc| tc.outcome.slice("type", "message") }.uniq
                                      .map { |e| e.merge("ruby_class" => settings["exception_map"].fetch(e["type"], e["type"])) },
        "ruby_requirements" => ruby_requirements(settings),
        "rails_integration" => @unit.project.target_runtime == "rails" ? rails_requirements : nil,
        "validation" => {
          "command" => "Submit the code on the unit page, then run Replay (and optionally Fuzz/Benchmark).",
          "comparison_strategy" => settings["strategy"], "float_tolerance" => settings["float_tolerance"],
          "exception_map" => settings["exception_map"], "compare_exception_messages" => settings["compare_exception_messages"]
        },
        "raise_sites" => { "file" => @unit.file_path, "lines" => @unit.raise_lines },
        "size_limit_lines" => (3 * @unit.loc) + 50,
        "trend" => Trend.new(@unit).to_h,
        "acceptance_criteria" => [
          "Every required recorded case matches (return value, type, stdout, stderr, file effects).",
          "Raised exceptions map to the declared Ruby classes, and every raise statement of the original is reached by a recorded case.",
          "`ruby -wc` reports no syntax errors or warnings, and the port has at most #{(3 * @unit.loc) + 50} code lines.",
          "Do not change the recordings to make a case pass; fix the implementation. Ask a human before accepting a known diff.",
          "If #{Trend::STALL_AFTER} attempts in a row don't increase the number of passing cases, stop and ask a human instead of guessing.",
          "Migration gate shows PASS. A developer approves it explicitly."
        ]
      }
    end

    def ruby_requirements(settings)
      [
        "Define `module Migrated` with `def self.#{@unit.name}(#{@unit.params.map { |p| p['default'] ? "#{p['name']} = …" : p['name'] }.join(', ')})`.",
        "Plain Ruby #{RUBY_VERSION}, standard library only (no gems).",
        "Integers stay Integer and floats stay Float; Python `1.0` must be Ruby `1.0`, not `1`.",
        "Raise #{settings['exception_map'].map { |py, rb| "#{rb} for #{py}" }.join(', ')}.",
        "Write files relative to the current working directory, exactly as the original does.",
        "Keep the same printed output (stdout/stderr) byte for byte."
      ]
    end

    def rails_requirements
      [ "Expose the logic as a plain Ruby object under app/services so it can be called outside controllers.",
       "Keep the `Migrated` module as a thin wrapper so PortPilot can replay it." ]
    end

    # Markdown rendering kept separate from data so the JSON stays the machine-readable contract.
    module Markdown
      def self.render(p)
        u = p["unit"]
        out = +"# Migrate `#{u['qualified_name']}` to Ruby\n\n"
        out << "_Generated by PortPilot for #{AgentTask::AGENTS.fetch(p['agent'])}. Schema `#{p['schema']}`._\n\n"
        out << "PortPilot recorded what the original does. **Your job is to write Ruby that behaves identically.** " \
               "PortPilot will replay every recorded case against your code and compare the results.\n\n"
        out << "## Original\n\n- File: `#{u['file']}` lines #{u['lines'].join('–')}\n- Signature: `#{u['signature']}`\n" \
               "- Risk: #{u['risk']} · complexity #{u['complexity']}\n"
        out << "- Side effects: #{p['side_effects'].presence&.join(', ') || 'none detected'}\n"
        out << "- Internal dependencies: #{p['dependencies']['internal'].presence&.join(', ') || 'none'}\n\n"
        out << "```python\n#{p['original_source']}\n```\n\n"
        out << "## Requirements\n\n#{p['ruby_requirements'].map { |r| "- #{r}" }.join("\n")}\n"
        out << "\n#{p['rails_integration'].map { |r| "- #{r}" }.join("\n")}\n" if p["rails_integration"]
        if p["expected_exceptions"].any?
          out << "\n## Expected exceptions\n\n| Python | Ruby | Example message |\n|---|---|---|\n"
          p["expected_exceptions"].each { |e| out << "| `#{e['type']}` | `#{e['ruby_class']}` | #{e['message'].to_s.gsub('|', '\\|')} |\n" }
        end
        out << "\n## Recorded cases\n\n"
        if p["recording"]
          out << "#{p['recording']['cases_included']} of #{p['recording']['cases_total']} cases shown.\n\n"
          out << "| # | args | expected | output/effects |\n|---|---|---|---|\n"
          p["cases"].each do |c|
            expected = c.dig("outcome", "kind") == "raise" ? "raises `#{c.dig('outcome', 'type')}`" : "`#{JSON.generate(c.dig('outcome', 'value')).truncate(60)}`"
            extra = [ c["stdout"].presence && "stdout #{c['stdout'].inspect.truncate(30)}",
                     Array(c["effects"]).any? && "writes #{c['effects'].map { |e| e['path'] }.join(', ')}" ].compact.join("; ")
            out << "| #{c['id']}#{c['required'] ? '' : ' (unstable)'} | `#{JSON.generate(c['args']).truncate(60).gsub('|', '\\|')}` | #{expected.gsub('|', '\\|')} | #{extra.gsub('|', '\\|')} |\n"
          end
        else
          out << "_No recording yet. Record behaviour before implementing._\n"
        end
        if Array(p.dig("raise_sites", "lines")).any?
          out << "\n## Raise statements that must be covered\n\n`#{p['raise_sites']['file']}` lines #{p['raise_sites']['lines'].join(', ')}.\n"
        end
        if p.dig("trend", "stalled")
          out << "\n> **Stalled:** the last #{p['trend']['attempts_without_progress']} attempts gained no passing case. Stop and ask a human before trying again.\n"
        end
        out << "\n## Validation\n\n- #{p['validation']['command']}\n- Strategy: `#{p['validation']['comparison_strategy']}`\n"
        out << "\n## Acceptance criteria\n\n#{p['acceptance_criteria'].map { |c| "- [ ] #{c}" }.join("\n")}\n"
        out
      end
    end
  end
end
