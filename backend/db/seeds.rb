require "faker"

puts "Seeding database..."

# Create default HR Manager user
User.find_or_create_by!(email: "hr@acme.com") do |user|
  user.name = "HR Manager"
  user.password = "password123"
  user.role = "hr_manager"
end
puts "Created default user: hr@acme.com / password123"

# Configuration for realistic data distribution
DEPARTMENTS = [
  "Engineering", "Sales", "Marketing", "Human Resources",
  "Finance", "Operations", "Product", "Customer Support",
  "Legal", "Data Science"
].freeze

COUNTRIES_WITH_CURRENCY = {
  "United States" => { currency: "USD", salary_range: 50_000..200_000, weight: 25 },
  "India" => { currency: "INR", salary_range: 400_000..3_000_000, weight: 20 },
  "United Kingdom" => { currency: "GBP", salary_range: 35_000..120_000, weight: 10 },
  "Germany" => { currency: "EUR", salary_range: 40_000..130_000, weight: 10 },
  "Canada" => { currency: "CAD", salary_range: 55_000..170_000, weight: 8 },
  "Australia" => { currency: "AUD", salary_range: 60_000..180_000, weight: 7 },
  "Singapore" => { currency: "SGD", salary_range: 50_000..150_000, weight: 5 },
  "Japan" => { currency: "JPY", salary_range: 4_000_000..15_000_000, weight: 5 },
  "Brazil" => { currency: "BRL", salary_range: 60_000..300_000, weight: 4 },
  "Netherlands" => { currency: "EUR", salary_range: 40_000..120_000, weight: 3 },
  "France" => { currency: "EUR", salary_range: 38_000..110_000, weight: 3 }
}.freeze

DESIGNATIONS = [
  "Junior Developer", "Mid Developer", "Senior Developer", "Lead Developer",
  "Junior Analyst", "Senior Analyst", "Manager", "Senior Manager",
  "Director", "VP", "Associate", "Consultant",
  "Specialist", "Coordinator", "Executive"
].freeze

# Build weighted country list for realistic distribution
weighted_countries = COUNTRIES_WITH_CURRENCY.flat_map do |country, config|
  [country] * config[:weight]
end

total = 10_000
batch_size = 1_000
employees_data = []

puts "Generating #{total} employees..."

total.times do |i|
  country = weighted_countries.sample
  country_config = COUNTRIES_WITH_CURRENCY[country]
  salary_range = country_config[:salary_range]
  base_salary = rand(salary_range).round(2)

  employees_data << {
    first_name: Faker::Name.first_name,
    last_name: Faker::Name.last_name,
    email: "employee#{i + 1}@acme.com",
    department: DEPARTMENTS.sample,
    designation: DESIGNATIONS.sample,
    country: country,
    base_salary: base_salary,
    currency: country_config[:currency],
    date_of_joining: Faker::Date.between(from: 10.years.ago, to: Date.current),
    created_at: Time.current,
    updated_at: Time.current
  }

  if employees_data.size >= batch_size
    Employee.insert_all(employees_data)
    employees_data = []
    puts "  Inserted #{i + 1} employees..."
  end
end

Employee.insert_all(employees_data) if employees_data.any?

puts "Seeded #{Employee.count} employees across #{Employee.distinct.count(:country)} countries and #{Employee.distinct.count(:department)} departments."
puts "Done!"
