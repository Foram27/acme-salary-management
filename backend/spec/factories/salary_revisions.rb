FactoryBot.define do
  factory :salary_revision do
    employee
    old_salary { 90000.00 }
    new_salary { 95000.00 }
    reason { "Annual performance review" }
  end
end
