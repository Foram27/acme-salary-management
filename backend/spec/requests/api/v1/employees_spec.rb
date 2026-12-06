require "rails_helper"

RSpec.describe "Api::V1::Employees", type: :request do
  let(:user) { create(:user) }
  let(:headers) { auth_headers(user) }

  describe "GET /api/v1/employees" do
    before { create_list(:employee, 3) }

    it "returns paginated employees list" do
      get "/api/v1/employees", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"].length).to eq(3)
      expect(json["meta"]["total_count"]).to eq(3)
    end

    it "returns 401 without authentication" do
      get "/api/v1/employees"
      expect(response).to have_http_status(:unauthorized)
    end

    it "filters by department" do
      create(:employee, department: "Sales")
      get "/api/v1/employees", params: { department: "Sales" }, headers: headers
      json = JSON.parse(response.body)
      expect(json["data"].length).to eq(1)
      expect(json["data"].first["department"]).to eq("Sales")
    end

    it "filters by country" do
      create(:employee, country: "India")
      get "/api/v1/employees", params: { country: "India" }, headers: headers
      json = JSON.parse(response.body)
      expect(json["data"].length).to eq(1)
    end

    it "searches by name" do
      create(:employee, first_name: "Unique")
      get "/api/v1/employees", params: { search: "Unique" }, headers: headers
      json = JSON.parse(response.body)
      expect(json["data"].length).to eq(1)
      expect(json["data"].first["first_name"]).to eq("Unique")
    end

    it "sorts by salary ascending" do
      Employee.destroy_all
      create(:employee, base_salary: 100000)
      create(:employee, base_salary: 50000)
      get "/api/v1/employees", params: { sort_by: "base_salary", sort_order: "asc" }, headers: headers
      json = JSON.parse(response.body)
      salaries = json["data"].map { |e| e["base_salary"] }
      expect(salaries).to eq(salaries.sort)
    end

    it "paginates results" do
      get "/api/v1/employees", params: { page: 1, per_page: 2 }, headers: headers
      json = JSON.parse(response.body)
      expect(json["data"].length).to eq(2)
      expect(json["meta"]["per_page"]).to eq(2)
    end
  end

  describe "GET /api/v1/employees/:id" do
    let(:employee) { create(:employee) }

    it "returns employee with salary revisions" do
      create(:salary_revision, employee: employee)
      get "/api/v1/employees/#{employee.id}", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"]["id"]).to eq(employee.id)
      expect(json["data"]["salary_revisions"].length).to eq(1)
    end

    it "returns 404 for non-existent employee" do
      get "/api/v1/employees/999999", headers: headers
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "POST /api/v1/employees" do
    let(:valid_params) do
      {
        first_name: "New", last_name: "Employee", email: "new.emp@acme.com",
        department: "Engineering", designation: "Developer", country: "India",
        base_salary: 80000, currency: "INR", date_of_joining: "2024-01-01"
      }
    end

    it "creates an employee" do
      post "/api/v1/employees", params: valid_params, headers: headers
      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["data"]["email"]).to eq("new.emp@acme.com")
    end

    it "returns 422 for invalid data" do
      post "/api/v1/employees", params: { first_name: "Only" }, headers: headers
      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "PUT /api/v1/employees/:id" do
    let(:employee) { create(:employee, base_salary: 90000) }

    it "updates employee details" do
      put "/api/v1/employees/#{employee.id}", params: { department: "Sales" }, headers: headers
      expect(response).to have_http_status(:ok)
      expect(employee.reload.department).to eq("Sales")
    end

    it "creates salary revision when salary changes" do
      put "/api/v1/employees/#{employee.id}",
        params: { base_salary: 100000, reason: "Promotion" },
        headers: headers
      expect(response).to have_http_status(:ok)
      expect(employee.salary_revisions.count).to eq(1)
      revision = employee.salary_revisions.last
      expect(revision.old_salary.to_f).to eq(90000.0)
      expect(revision.new_salary.to_f).to eq(100000.0)
      expect(revision.reason).to eq("Promotion")
    end

    it "does not create revision when salary stays the same" do
      put "/api/v1/employees/#{employee.id}", params: { department: "HR" }, headers: headers
      expect(employee.salary_revisions.count).to eq(0)
    end
  end

  describe "DELETE /api/v1/employees/:id" do
    let!(:employee) { create(:employee) }

    it "deletes the employee" do
      expect {
        delete "/api/v1/employees/#{employee.id}", headers: headers
      }.to change(Employee, :count).by(-1)
      expect(response).to have_http_status(:ok)
    end
  end

  describe "GET /api/v1/employees/export" do
    before { create_list(:employee, 3) }

    it "returns CSV data" do
      get "/api/v1/employees/export", headers: headers
      expect(response).to have_http_status(:ok)
      expect(response.content_type).to include("text/csv")
    end
  end
end
