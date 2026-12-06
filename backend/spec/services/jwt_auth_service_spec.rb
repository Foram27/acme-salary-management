require "rails_helper"

RSpec.describe JwtAuthService, type: :service do
  describe ".encode" do
    it "returns a JWT token string" do
      token = described_class.encode(user_id: 1)
      expect(token).to be_a(String)
      expect(token.split(".").length).to eq(3)
    end
  end

  describe ".decode" do
    it "decodes a valid token and returns the payload" do
      token = described_class.encode(user_id: 42)
      payload = described_class.decode(token)
      expect(payload[:user_id]).to eq(42)
    end

    it "returns nil for an invalid token" do
      payload = described_class.decode("invalid.token.string")
      expect(payload).to be_nil
    end

    it "returns nil for an expired token" do
      payload = { user_id: 1, exp: 1.hour.ago.to_i }
      token = JWT.encode(payload, described_class::SECRET_KEY, "HS256")
      result = described_class.decode(token)
      expect(result).to be_nil
    end
  end
end
