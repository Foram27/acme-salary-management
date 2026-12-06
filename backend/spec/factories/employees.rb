FactoryBot.define do
  factory :employee do
    first_name { "John" }
    last_name { "Doe" }
    sequence(:email) { |n| "employee#{n}@acme.com" }
    department { "Engineering" }
    designation { "Senior Developer" }
    country { "United States" }
    base_salary { 95000.00 }
    currency { "USD" }
    date_of_joining { Date.new(2022, 1, 15) }
  end
end
