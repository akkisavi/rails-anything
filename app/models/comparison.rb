class Comparison < ApplicationRecord
  belongs_to :execution
  belongs_to :test_case, optional: true
  belongs_to :known_diff, optional: true

  scope :failing, -> { where(passed: false) }
end
