FactoryBot.define do
  factory :user do
    sequence(:email) { |n| "user#{n}@acme.com" }
    name { "Test User" }
    password { "password123" }
    role { "hr_manager" }
  end
end
