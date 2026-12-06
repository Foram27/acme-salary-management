class SalaryRevision < ApplicationRecord
  belongs_to :employee

  validates :old_salary, presence: true, numericality: { greater_than: 0 }
  validates :new_salary, presence: true, numericality: { greater_than: 0 }
  validates :reason, presence: true
end
