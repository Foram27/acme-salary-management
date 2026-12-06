# Standardizes all API JSON responses across the application.
# Every controller action uses this instead of ad-hoc render calls,
# so the frontend always gets a consistent { status, message, data/errors } shape.
class ApiResponseService
  # GET requests that return data — HTTP 200
  def self.success(data: nil, message: "Success", meta: nil)
    response = { status: "success", message: message }
    response[:data] = data if data
    response[:meta] = meta if meta
    response
  end

  # POST requests that create a resource — HTTP 201
  def self.created(data: nil, message: "Resource created successfully")
    { status: "success", message: message, data: data }
  end

  # Malformed or missing params — HTTP 400
  def self.bad_request(message: "Bad request", errors: nil)
    response = { status: "error", message: message }
    response[:errors] = errors if errors
    response
  end

  # Missing or expired JWT token — HTTP 401
  def self.unauthorized(message: "Unauthorized. Invalid or missing token.")
    { status: "error", message: message }
  end

  # Valid token but insufficient permissions — HTTP 403
  def self.forbidden(message: "Forbidden. You do not have access.")
    { status: "error", message: message }
  end

  # Record doesn't exist — HTTP 404
  def self.not_found(message: "Resource not found")
    { status: "error", message: message }
  end

  # ActiveRecord validation failures — HTTP 422
  def self.unprocessable_entity(message: "Validation failed", errors: nil)
    response = { status: "error", message: message }
    response[:errors] = errors if errors
    response
  end

  # Unexpected server errors — HTTP 500
  def self.internal_error(message: "Something went wrong")
    { status: "error", message: message }
  end
end
