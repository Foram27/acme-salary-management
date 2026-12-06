require "rails_helper"

RSpec.describe User, type: :model do
  describe "validations" do
    subject { build(:user) }

    it { should validate_presence_of(:email) }
    it { should validate_uniqueness_of(:email) }
    it { should validate_presence_of(:name) }
    it { should validate_presence_of(:role) }
    it { should validate_inclusion_of(:role).in_array(%w[hr_manager admin]) }
    it { should have_secure_password }
  end

  describe "email format" do
    it "rejects invalid email" do
      user = build(:user, email: "invalid")
      expect(user).not_to be_valid
    end

    it "accepts valid email" do
      user = build(:user, email: "valid@example.com")
      expect(user).to be_valid
    end
  end
end
