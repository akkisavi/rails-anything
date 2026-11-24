class MigrationAttempt < ApplicationRecord
  MAX_CODE_BYTES = 200_000

  belongs_to :migration_unit
  belongs_to :user, optional: true

  validates :code, presence: true, length: { maximum: MAX_CODE_BYTES }
  validates :number, presence: true, uniqueness: { scope: :migration_unit_id }
  validate :defines_migrated_method

  before_validation :assign_number, on: :create

  private

  def assign_number
    self.number ||= (migration_unit&.migration_attempts&.maximum(:number) || 0) + 1
  end

  def defines_migrated_method
    return if code.blank? || migration_unit.nil?
    return if code.match?(/module\s+Migrated\b/) && code.match?(/def\s+self\.#{Regexp.escape(migration_unit.name)}\b/)

    errors.add(:code, "must define `module Migrated` with `def self.#{migration_unit&.name}`")
  end
end
