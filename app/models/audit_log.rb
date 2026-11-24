class AuditLog < ApplicationRecord
  belongs_to :project
  belongs_to :user, optional: true
  belongs_to :subject, polymorphic: true, optional: true

  validates :action, presence: true

  def readonly? = persisted?

  def self.record!(project:, user:, action:, subject: nil, **details)
    create!(project: project, user: user, action: action, subject: subject, details: details)
  end
end
