require "rails_helper"

RSpec.describe ApiResponseService, type: :service do
  describe ".success" do
    it "returns success response with data" do
      result = described_class.success(data: { name: "test" }, message: "OK")
      expect(result[:status]).to eq("success")
      expect(result[:message]).to eq("OK")
      expect(result[:data][:name]).to eq("test")
    end

    it "includes meta when provided" do
      result = described_class.success(meta: { page: 1 })
      expect(result[:meta][:page]).to eq(1)
    end
  end

  describe ".created" do
    it "returns created response" do
      result = described_class.created(data: { id: 1 })
      expect(result[:status]).to eq("success")
      expect(result[:message]).to eq("Resource created successfully")
    end
  end

  describe ".unauthorized" do
    it "returns unauthorized response" do
      result = described_class.unauthorized
      expect(result[:status]).to eq("error")
      expect(result[:message]).to include("Unauthorized")
    end
  end

  describe ".not_found" do
    it "returns not found response" do
      result = described_class.not_found
      expect(result[:status]).to eq("error")
      expect(result[:message]).to include("not found")
    end
  end

  describe ".unprocessable_entity" do
    it "returns validation error with errors list" do
      result = described_class.unprocessable_entity(errors: ["Name can't be blank"])
      expect(result[:status]).to eq("error")
      expect(result[:errors]).to include("Name can't be blank")
    end
  end
end
