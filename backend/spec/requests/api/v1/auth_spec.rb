require "rails_helper"

RSpec.describe "Api::V1::Auth", type: :request do
  describe "POST /api/v1/auth/register" do
    let(:valid_params) { { email: "new@acme.com", password: "password123", name: "New User" } }

    it "registers a new user and returns token" do
      post "/api/v1/auth/register", params: valid_params
      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["status"]).to eq("success")
      expect(json["data"]["token"]).to be_present
      expect(json["data"]["user"]["email"]).to eq("new@acme.com")
    end

    it "returns 422 for duplicate email" do
      create(:user, email: "new@acme.com")
      post "/api/v1/auth/register", params: valid_params
      expect(response).to have_http_status(:unprocessable_entity)
    end

    it "returns 422 for missing fields" do
      post "/api/v1/auth/register", params: { email: "test@acme.com" }
      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe "POST /api/v1/auth/login" do
    let!(:user) { create(:user, email: "login@acme.com", password: "password123") }

    it "logs in with valid credentials" do
      post "/api/v1/auth/login", params: { email: "login@acme.com", password: "password123" }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"]["token"]).to be_present
      expect(json["data"]["user"]["email"]).to eq("login@acme.com")
    end

    it "returns 401 for invalid password" do
      post "/api/v1/auth/login", params: { email: "login@acme.com", password: "wrong" }
      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 401 for non-existent email" do
      post "/api/v1/auth/login", params: { email: "nobody@acme.com", password: "password123" }
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "GET /api/v1/auth/me" do
    it "returns current user with valid token" do
      user = create(:user)
      get "/api/v1/auth/me", headers: auth_headers(user)
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["data"]["id"]).to eq(user.id)
    end

    it "returns 401 without token" do
      get "/api/v1/auth/me"
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "PUT /api/v1/auth/change_password" do
    let(:user) { create(:user, password: "oldpass123") }

    it "changes password with correct current password" do
      put "/api/v1/auth/change_password",
        params: { current_password: "oldpass123", new_password: "newpass456" },
        headers: auth_headers(user)
      expect(response).to have_http_status(:ok)
      expect(user.reload.authenticate("newpass456")).to be_truthy
    end

    it "returns 400 with wrong current password" do
      put "/api/v1/auth/change_password",
        params: { current_password: "wrongpass", new_password: "newpass456" },
        headers: auth_headers(user)
      expect(response).to have_http_status(:bad_request)
      json = JSON.parse(response.body)
      expect(json["message"]).to eq("Current password is incorrect")
    end

    it "returns 401 without authentication" do
      put "/api/v1/auth/change_password",
        params: { current_password: "oldpass123", new_password: "newpass456" }
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
