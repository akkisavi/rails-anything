class TestCase < ApplicationRecord
  ORIGINS = %w[manual generated fuzz].freeze

  belongs_to :recording
  validates :origin, inclusion: { in: ORIGINS }

  def outcome = expected&.dig("outcome") || {}
  def raises? = outcome["kind"] == "raise"

  def input_label
    parts = Array(args).map { |a| JSON.generate(a) }
    parts += (kwargs || {}).map { |k, v| "#{k}=#{JSON.generate(v)}" }
    parts.join(", ").truncate(120)
  end
end
