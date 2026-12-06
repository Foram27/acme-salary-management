class ApiResponseService
  # Renders a successful response with data
  # HTTP 200 OK
  def self.success(data: nil, message: "Success", meta: nil)
    response = { status: "success", message: message }
    response[:data] = data if data
    response[:meta] = meta if meta
    response
  end

  # Renders a successful creation response
  # HTTP 201 Created
  def self.created(data: nil, message: "Resource created successfully")
    { status: "success", message: message, data: data }
  end

  # Renders a client error response
  # HTTP 400 Bad Request
  def self.bad_request(message: "Bad request", errors: nil)
    response = { status: "error", message: message }
    response[:errors] = errors if errors
    response
  end

  # Renders an authentication error response
  # HTTP 401 Unauthorized
  def self.unauthorized(message: "Unauthorized. Invalid or missing token.")
    { status: "error", message: message }
  end

  # Renders a forbidden error response
  # HTTP 403 Forbidden
  def self.forbidden(message: "Forbidden. You do not have access.")
    { status: "error", message: message }
  end

  # Renders a not found error response
  # HTTP 404 Not Found
  def self.not_found(message: "Resource not found")
    { status: "error", message: message }
  end

  # Renders a validation error response
  # HTTP 422 Unprocessable Entity
  def self.unprocessable_entity(message: "Validation failed", errors: nil)
    response = { status: "error", message: message }
    response[:errors] = errors if errors
    response
  end

  # Renders a server error response
  # HTTP 500 Internal Server Error
  def self.internal_error(message: "Something went wrong")
    { status: "error", message: message }
  end
end
