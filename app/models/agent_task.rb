class AgentTask < ApplicationRecord
  AGENTS = { "claude_code" => "Claude Code", "codex" => "Codex", "opencode" => "OpenCode" }.freeze

  belongs_to :migration_unit
  belongs_to :recording, optional: true
  belongs_to :user, optional: true

  validates :agent, inclusion: { in: AGENTS.keys }
  validates :markdown, presence: true

  def agent_name = AGENTS.fetch(agent)
end
