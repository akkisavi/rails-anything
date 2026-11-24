class Execution < ApplicationRecord
  KINDS = %w[analyze record replay fuzz benchmark].freeze
  STATUSES = %w[queued running succeeded failed cancelled].freeze
  FINISHED = %w[succeeded failed cancelled].freeze
  LOG_LIMIT = 64.kilobytes

  belongs_to :project
  belongs_to :migration_unit, optional: true
  belongs_to :user, optional: true
  belongs_to :migration_attempt, optional: true
  belongs_to :recording, optional: true
  has_many :comparisons, -> { order(:position) }, dependent: :delete_all
  has_one :produced_recording, class_name: "Recording", dependent: :nullify
  has_one :analysis, dependent: :nullify

  validates :kind, inclusion: { in: KINDS }
  validates :status, inclusion: { in: STATUSES }

  scope :recent, -> { order(created_at: :desc) }
  scope :active, -> { where(status: %w[queued running]) }

  def finished? = FINISHED.include?(status)
  def active? = !finished?
  def settings_hash = settings || {}
  def summary_hash = summary || {}

  def duration
    return unless started_at
    (finished_at || Time.current) - started_at
  end

  def percent
    return 0 if total.zero?
    ((completed + failed) * 100.0 / total).round
  end

  # Atomically claim a queued execution so a retried job never runs it twice.
  def claim!
    claimed = self.class.where(id: id, status: "queued").update_all(status: "running", started_at: Time.current,
                                                                    updated_at: Time.current)
    reload
    claimed == 1
  end

  def cancellation_requested?
    self.class.where(id: id).pick(:cancel_requested)
  end

  def request_cancel!
    return false if finished?
    update!(cancel_requested: true)
    finish!("cancelled") if status == "queued"
    true
  end

  def stage!(text)
    update!(stage: text)
    log!(text)
  end

  def progress!(completed: self.completed, failed: self.failed, total: self.total)
    update!(completed: completed, failed: failed, total: total)
    broadcast_progress
  end

  def log!(line)
    stamped = "[#{Time.current.utc.strftime('%H:%M:%S')}] #{line.to_s.truncate(2_000)}\n"
    if (log.to_s.bytesize + stamped.bytesize) < LOG_LIMIT
      self.class.where(id: id).update_all([ "log = CONCAT(COALESCE(log, ''), ?)", stamped ])
      self.log = log.to_s + stamped
      broadcast_append_to(self, target: "execution_#{id}_log", html: ERB::Util.html_escape(stamped))
    end
    Rails.logger.info("[execution #{id}] #{line}")
  end

  def finish!(final_status, error: nil, summary: nil)
    attrs = { status: final_status, finished_at: Time.current, error: error }
    attrs[:summary] = summary if summary
    update!(attrs)
    log!(error ? "#{final_status}: #{error}" : final_status)
    broadcast_progress
    broadcast_refresh_to(self) # morph the open page so results/gate render once finished
  end

  def broadcast_progress
    broadcast_replace_to(self, target: "execution_#{id}_progress", partial: "executions/progress",
                               locals: { execution: self })
  end
end
