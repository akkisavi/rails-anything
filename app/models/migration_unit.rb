class MigrationUnit < ApplicationRecord
  STATUSES = %w[pending recorded task_generated implemented validated approved].freeze
  RISKS = %w[low medium high].freeze
  ROUTINGS = %w[original shadow migrated].freeze
  DEFAULT_EXCEPTION_MAP = {
    "ValueError" => "ArgumentError", "TypeError" => "TypeError", "KeyError" => "KeyError",
    "ZeroDivisionError" => "ZeroDivisionError", "IndexError" => "IndexError", "AttributeError" => "NoMethodError",
    # errno codes differ by platform, so any Errno::* class matches a Python OSError.
    "OSError" => "Errno::*", "FileNotFoundError" => "Errno::ENOENT", "PermissionError" => "Errno::EACCES",
    # JavaScript/TypeScript: plain Error is Ruby's default RuntimeError (`raise "msg"`).
    "Error" => "RuntimeError", "RangeError" => "RangeError",
    # Go: returned errors and panics; other compiled languages add theirs in lang_<language>.py docs.
    "error" => "RuntimeError", "panic" => "RuntimeError"
  }.freeze
  DEFAULT_COMPATIBILITY = {
    "strategy" => "exact", "float_tolerance" => nil, "compare_exception_messages" => false,
    "ignore_stdout" => false, "regex_replace" => [], "exception_map" => DEFAULT_EXCEPTION_MAP,
    "require_fuzz" => false, "fuzz_min_pass_rate" => 1.0, "max_slowdown" => nil
  }.freeze

  belongs_to :project
  belongs_to :analysis, optional: true
  belongs_to :approved_by, class_name: "User", optional: true
  # Destroy order matters for foreign keys: tasks and executions reference recordings.
  has_many :agent_tasks, dependent: :destroy
  has_many :known_diffs, dependent: :destroy
  has_many :executions, dependent: :destroy
  has_many :migration_attempts, dependent: :destroy
  has_many :recordings, dependent: :destroy

  validates :qualified_name, :name, :file_path, presence: true
  validates :status, inclusion: { in: STATUSES }
  validates :risk, inclusion: { in: RISKS }
  validates :routing, inclusion: { in: ROUTINGS }

  # Dependency waves first (earlier waves unblock later ones), then priority within a wave.
  scope :by_priority, -> { order(Arel.sql("wave IS NULL, wave ASC"), priority: :desc, qualified_name: :asc) }

  def compatibility_settings = DEFAULT_COMPATIBILITY.merge(compatibility || {})
  def current_recording = recordings.order(:created_at).last
  def current_attempt = migration_attempts.order(:number).last
  def latest_execution(kind) = executions.where(kind: kind).order(:created_at).last
  def recordable? = kind == "function" && project.recording_supported?
  def params = Array(signature&.dig("params"))
  def recording_stale? = current_recording.present? && current_recording.source_digest != source_digest

  def signature_text
    args = params.map do |p|
      text = p["name"].to_s
      text = "*#{text}" if p["kind"] == "varargs"
      text = "**#{text}" if p["kind"] == "kwargs"
      text += ": #{p['annotation']}" if p["annotation"]
      text += " = #{p['default']}" if p["default"]
      text
    end
    "#{name}(#{args.join(', ')})#{signature&.dig('returns') ? " -> #{signature['returns']}" : ''}"
  end

  def advance_status!(new_status)
    update!(status: new_status) if STATUSES.index(new_status) > STATUSES.index(status)
  end

  def to_param = id.to_s
end
