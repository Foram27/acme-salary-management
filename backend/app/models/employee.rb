class Employee < ApplicationRecord
  has_many :salary_revisions, dependent: :destroy

  validates :first_name, presence: true
  validates :last_name, presence: true
  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :department, presence: true
  validates :designation, presence: true
  validates :country, presence: true
  validates :base_salary, presence: true, numericality: { greater_than: 0 }
  validates :currency, presence: true
  validates :date_of_joining, presence: true

  scope :search_by_name_or_email, ->(query) {
    where("first_name ILIKE :q OR last_name ILIKE :q OR email ILIKE :q", q: "%#{sanitize_sql_like(query)}%")
  }

  scope :filter_by_department, ->(department) { where(department: department) }
  scope :filter_by_country, ->(country) { where(country: country) }
  scope :filter_by_salary_range, ->(min, max) {
    scope = all
    scope = scope.where("base_salary >= ?", min) if min.present?
    scope = scope.where("base_salary <= ?", max) if max.present?
    scope
  }

  def full_name
    "#{first_name} #{last_name}"
  end
end
