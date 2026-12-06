Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      # Auth routes
      post "auth/register", to: "auth#register"
      post "auth/login", to: "auth#login"
      get "auth/me", to: "auth#me"
      put "auth/change_password", to: "auth#change_password"

      # Employee routes
      get "employees/export", to: "employees#export"
      resources :employees, only: [:index, :show, :create, :update, :destroy]

      # Analytics routes
      get "analytics/summary", to: "analytics#summary"
      get "analytics/by_department", to: "analytics#by_department"
      get "analytics/by_country", to: "analytics#by_country"
      get "analytics/salary_distribution", to: "analytics#salary_distribution"
      get "analytics/departments_list", to: "analytics#departments_list"
      get "analytics/countries_list", to: "analytics#countries_list"
    end
  end

  get "up" => "rails/health#show", as: :rails_health_check
end
