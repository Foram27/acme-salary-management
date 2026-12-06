Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    urls = ENV.fetch("FRONTEND_URL", "http://localhost:5173").split(",").map(&:strip)
    origins(*urls)

    resource "*",
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete, :options, :head],
      expose: ["Authorization"]
  end
end
