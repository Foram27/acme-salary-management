class JwtAuthService
  SECRET_KEY = Rails.application.credentials.secret_key_base || ENV.fetch("JWT_SECRET", "fallback_dev_secret_key")
  EXPIRATION = 24.hours

  # Encodes a payload into a JWT token
  # Returns a signed JWT string with expiration claim
  def self.encode(payload)
    payload[:exp] = EXPIRATION.from_now.to_i
    JWT.encode(payload, SECRET_KEY, "HS256")
  end

  # Decodes a JWT token and returns the payload
  # Returns HashWithIndifferentAccess or nil if invalid/expired
  def self.decode(token)
    decoded = JWT.decode(token, SECRET_KEY, true, algorithm: "HS256")
    HashWithIndifferentAccess.new(decoded.first)
  rescue JWT::ExpiredSignature
    nil
  rescue JWT::DecodeError
    nil
  end
end
