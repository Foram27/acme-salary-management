require "rails_helper"

RSpec.describe SalaryRevision, type: :model do
  describe "validations" do
    it { should validate_presence_of(:old_salary) }
    it { should validate_numericality_of(:old_salary).is_greater_than(0) }
    it { should validate_presence_of(:new_salary) }
    it { should validate_numericality_of(:new_salary).is_greater_than(0) }
    it { should validate_presence_of(:reason) }
  end

  describe "associations" do
    it { should belong_to(:employee) }
  end
end
