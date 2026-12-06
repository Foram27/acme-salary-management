require "rails_helper"

RSpec.describe "Api::V1::Analytics", type: :request do
  let(:user) { create(:user) }
  let(:headers) { auth_headers(user) }

  before do
    create(:employee, department: "Engineering", country: "United States", base_salary: 100000)
    create(:employee, department: "Engineering", country: "India", base_salary: 80000)
    create(:employee, department: "Sales", country: "United States", base_salary: 70000)
  end

  describe "GET /api/v1/analytics/summary" do
    it "returns salary summary statistics" do
      get "/api/v1/analytics/summary", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      data = json["data"]
      expect(data["total_employees"]).to eq(3)
      expect(data["total_payroll"]).to eq(250000.0)
      expect(data["average_salary"]).to be_within(1).of(83333.33)
      expect(data["min_salary"]).to eq(70000.0)
      expect(data["max_salary"]).to eq(100000.0)
      expect(data["total_departments"]).to eq(2)
      expect(data["total_countries"]).to eq(2)
    end

    it "returns 401 without authentication" do
      get "/api/v1/analytics/summary"
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "GET /api/v1/analytics/by_department" do
    it "returns breakdown by department" do
      get "/api/v1/analytics/by_department", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"].length).to eq(2)
      engineering = json["data"].find { |d| d["department"] == "Engineering" }
      expect(engineering["employee_count"]).to eq(2)
      expect(engineering["average_salary"]).to eq(90000.0)
    end
  end

  describe "GET /api/v1/analytics/by_country" do
    it "returns breakdown by country" do
      get "/api/v1/analytics/by_country", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"].length).to eq(2)
      us = json["data"].find { |d| d["country"] == "United States" }
      expect(us["employee_count"]).to eq(2)
    end
  end

  describe "GET /api/v1/analytics/salary_distribution" do
    it "returns salary distribution histogram" do
      get "/api/v1/analytics/salary_distribution", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"]).to be_an(Array)
      total = json["data"].sum { |d| d["count"] }
      expect(total).to eq(3)
    end
  end

  describe "GET /api/v1/analytics/departments_list" do
    it "returns list of unique departments" do
      get "/api/v1/analytics/departments_list", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"]).to include("Engineering", "Sales")
    end
  end

  describe "GET /api/v1/analytics/countries_list" do
    it "returns list of unique countries" do
      get "/api/v1/analytics/countries_list", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"]).to include("United States", "India")
    end
  end
end
