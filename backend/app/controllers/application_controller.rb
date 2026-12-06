class ApplicationController < ActionController::API
  before_action :authenticate_request

  private

  # Extracts JWT token from Authorization header and validates it.
  # Sets @current_user if token is valid, returns 401 if not.
  def authenticate_request
    token = extract_token_from_header
    if token
      payload = JwtAuthService.decode(token)
      if payload
        @current_user = User.find_by(id: payload[:user_id])
      end
    end

    unless @current_user
      render json: ApiResponseService.unauthorized, status: :unauthorized
    end
  end

  # Extracts Bearer token from the Authorization header
  def extract_token_from_header
    header = request.headers["Authorization"]
    header&.split(" ")&.last
  end
end
