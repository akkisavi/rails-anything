class Analysis < ApplicationRecord
  belongs_to :project
  belongs_to :execution, optional: true
  has_many :migration_units, dependent: :nullify

  def files = Array(report&.dig("files"))
  def external_libraries = files.flat_map { |f| Array(f["external"]) }.uniq.sort
end
