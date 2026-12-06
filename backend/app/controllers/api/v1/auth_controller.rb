module Api
  module V1
    class AuthController < ApplicationController
      skip_before_action :authenticate_request, only: [:login, :register]

      # POST /api/v1/auth/register
      # Request body: { email: string, password: string, name: string }
      # Response 201: { status: "success", message: "...", data: { token: "jwt_token", user: { id, email, name, role } } }
      # Response 422: { status: "error", message: "Validation failed", errors: [...] }
      def register
        user = User.new(register_params)

        if user.save
          token = JwtAuthService.encode(user_id: user.id)
          render json: ApiResponseService.created(
            data: { token: token, user: user_response(user) },
            message: "User registered successfully"
          ), status: :created
        else
          render json: ApiResponseService.unprocessable_entity(
            errors: user.errors.full_messages
          ), status: :unprocessable_entity
        end
      end

      # POST /api/v1/auth/login
      # Request body: { email: string, password: string }
      # Response 200: { status: "success", message: "...", data: { token: "jwt_token", user: { id, email, name, role } } }
      # Response 401: { status: "error", message: "Invalid email or password" }
      def login
        user = User.find_by(email: login_params[:email])

        if user&.authenticate(login_params[:password])
          token = JwtAuthService.encode(user_id: user.id)
          render json: ApiResponseService.success(
            data: { token: token, user: user_response(user) },
            message: "Login successful"
          ), status: :ok
        else
          render json: ApiResponseService.unauthorized(
            message: "Invalid email or password"
          ), status: :unauthorized
        end
      end

      # GET /api/v1/auth/me
      # Headers: Authorization: Bearer <token>
      # Response 200: { status: "success", data: { id, email, name, role } }
      # Response 401: { status: "error", message: "Unauthorized" }
      def me
        render json: ApiResponseService.success(
          data: user_response(@current_user)
        ), status: :ok
      end

      # PUT /api/v1/auth/change_password
      # Headers: Authorization: Bearer <token>
      # Request body: { current_password: string, new_password: string }
      # Response 200: { status: "success", message: "Password changed successfully" }
      # Response 400: { status: "error", message: "Current password is incorrect" }
      # Response 422: { status: "error", message: "Validation failed", errors: [...] }
      def change_password
        unless @current_user.authenticate(params[:current_password])
          return render json: ApiResponseService.bad_request(
            message: "Current password is incorrect"
          ), status: :bad_request
        end

        if @current_user.update(password: params[:new_password])
          render json: ApiResponseService.success(
            message: "Password changed successfully"
          ), status: :ok
        else
          render json: ApiResponseService.unprocessable_entity(
            errors: @current_user.errors.full_messages
          ), status: :unprocessable_entity
        end
      end

      private

      def register_params
        params.permit(:email, :password, :name)
      end

      def login_params
        params.permit(:email, :password)
      end

      def user_response(user)
        { id: user.id, email: user.email, name: user.name, role: user.role }
      end
    end
  end
end
