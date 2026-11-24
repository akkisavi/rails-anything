class Recording < ApplicationRecord
  FORMAT_VERSION = "portpilot.recording/v1".freeze

  belongs_to :migration_unit
  belongs_to :execution, optional: true
  has_many :test_cases, -> { order(:position) }, dependent: :destroy
  has_one_attached :fixture

  def required_cases = test_cases.where(required: true)
end
