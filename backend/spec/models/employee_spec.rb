require "rails_helper"

RSpec.describe Employee, type: :model do
  describe "validations" do
    subject { build(:employee) }

    it { should validate_presence_of(:first_name) }
    it { should validate_presence_of(:last_name) }
    it { should validate_presence_of(:email) }
    it { should validate_uniqueness_of(:email) }
    it { should validate_presence_of(:department) }
    it { should validate_presence_of(:designation) }
    it { should validate_presence_of(:country) }
    it { should validate_presence_of(:base_salary) }
    it { should validate_numericality_of(:base_salary).is_greater_than(0) }
    it { should validate_presence_of(:currency) }
    it { should validate_presence_of(:date_of_joining) }
  end

  describe "associations" do
    it { should have_many(:salary_revisions).dependent(:destroy) }
  end

  describe "#full_name" do
    it "returns first and last name combined" do
      employee = build(:employee, first_name: "Jane", last_name: "Smith")
      expect(employee.full_name).to eq("Jane Smith")
    end
  end

  describe ".search_by_name_or_email" do
    before do
      create(:employee, first_name: "Alice", last_name: "Johnson", email: "alice@acme.com")
      create(:employee, first_name: "Bob", last_name: "Smith", email: "bob@acme.com")
    end

    it "finds employees by first name" do
      results = Employee.search_by_name_or_email("Alice")
      expect(results.count).to eq(1)
      expect(results.first.first_name).to eq("Alice")
    end

    it "finds employees by email" do
      results = Employee.search_by_name_or_email("bob@acme")
      expect(results.count).to eq(1)
      expect(results.first.first_name).to eq("Bob")
    end

    it "is case-insensitive" do
      results = Employee.search_by_name_or_email("alice")
      expect(results.count).to eq(1)
    end
  end

  describe ".filter_by_department" do
    before do
      create(:employee, department: "Engineering")
      create(:employee, department: "Sales")
    end

    it "filters by department" do
      results = Employee.filter_by_department("Engineering")
      expect(results.count).to eq(1)
      expect(results.first.department).to eq("Engineering")
    end
  end

  describe ".filter_by_salary_range" do
    before do
      create(:employee, base_salary: 50000)
      create(:employee, base_salary: 100000)
      create(:employee, base_salary: 150000)
    end

    it "filters by minimum salary" do
      results = Employee.filter_by_salary_range(80000, nil)
      expect(results.count).to eq(2)
    end

    it "filters by maximum salary" do
      results = Employee.filter_by_salary_range(nil, 120000)
      expect(results.count).to eq(2)
    end

    it "filters by salary range" do
      results = Employee.filter_by_salary_range(60000, 120000)
      expect(results.count).to eq(1)
    end
  end
end
