# An explicitly accepted difference: for this exact input, the migrated implementation may
# produce exactly `actual` instead of the recorded behaviour. It is audited, needs a reason,
# and the gate fails once the case stops differing (so stale acceptances get removed).
class KnownDiff < ApplicationRecord
  belongs_to :migration_unit
  belongs_to :user, optional: true
  has_many :comparisons, dependent: :nullify

  validates :reason, presence: true, length: { maximum: 1_000 }
  validates :actual, presence: true

  OBSERVABLE = %w[outcome stdout stderr effects].freeze

  def self.observable(result) = result.to_h.slice(*OBSERVABLE)

  def matches?(input, migrated)
    args == input["args"] && (kwargs.presence || {}) == (input["kwargs"].presence || {}) &&
      actual == self.class.observable(migrated)
  end
end
