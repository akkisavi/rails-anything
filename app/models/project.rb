class Project < ApplicationRecord
  SOURCE_LANGUAGES = LanguageAdapters.supported.freeze
  TARGET_RUNTIMES = %w[ruby rails].freeze
  PROJECT_TYPES = %w[library cli http_service application].freeze
  RECORDABLE_TYPES = %w[library].freeze

  belongs_to :user
  # Destroy order matters for foreign keys: executions (and their comparisons) first, then units, then analyses.
  has_many :executions, dependent: :destroy
  has_many :migration_units, dependent: :destroy
  has_many :analyses, dependent: :destroy
  has_many :audit_logs, dependent: :delete_all

  validates :name, presence: true, length: { maximum: 120 }, uniqueness: { scope: :user_id }
  validates :source_language, inclusion: { in: SOURCE_LANGUAGES }
  validates :target_runtime, inclusion: { in: TARGET_RUNTIMES }
  validates :project_type, inclusion: { in: PROJECT_TYPES }
  validates :repository_url, format: { with: %r{\Ahttps://[\w.-]+/[\w./-]+\z}, allow_blank: true }
  validate :repository_path_is_allowed

  def source_root
    Projects::RepositoryPath.resolve(repository_path)
  end

  def latest_analysis = analyses.order(:created_at).last
  def recording_supported? = RECORDABLE_TYPES.include?(project_type)

  def unit_counts
    counts = migration_units.group(:status).count
    { total: counts.values.sum, approved: counts.fetch("approved", 0),
      pending: counts.values.sum - counts.fetch("approved", 0) }
  end

  private

  def repository_path_is_allowed
    Projects::RepositoryPath.resolve(repository_path)
  rescue Projects::RepositoryPath::Invalid => e
    errors.add(:repository_path, e.message)
  end
end
