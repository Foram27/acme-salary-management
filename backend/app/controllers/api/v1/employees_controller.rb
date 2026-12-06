module Api
  module V1
    class EmployeesController < BaseController
      before_action :set_employee, only: [:show, :update, :destroy]

      # GET /api/v1/employees
      # Query params: page (int), per_page (int), search (string), department (string),
      #               country (string), min_salary (decimal), max_salary (decimal),
      #               sort_by (string), sort_order (asc|desc)
      # Response 200: { status: "success", data: [employees], meta: { current_page, total_pages, total_count, per_page } }
      def index
        employees = Employee.all

        employees = employees.search_by_name_or_email(params[:search]) if params[:search].present?
        employees = employees.filter_by_department(params[:department]) if params[:department].present?
        employees = employees.filter_by_country(params[:country]) if params[:country].present?
        employees = employees.filter_by_salary_range(params[:min_salary], params[:max_salary]) if params[:min_salary].present? || params[:max_salary].present?

        sort_by = %w[first_name last_name email department country base_salary date_of_joining created_at].include?(params[:sort_by]) ? params[:sort_by] : "created_at"
        sort_order = params[:sort_order] == "asc" ? "asc" : "desc"
        employees = employees.order("#{sort_by} #{sort_order}")

        per_page = (params[:per_page] || 25).to_i.clamp(1, 100)
        paginated = employees.page(params[:page]).per(per_page)

        render json: ApiResponseService.success(
          data: paginated.map { |e| employee_response(e) },
          meta: {
            current_page: paginated.current_page,
            total_pages: paginated.total_pages,
            total_count: paginated.total_count,
            per_page: per_page
          }
        ), status: :ok
      end

      # GET /api/v1/employees/:id
      # Response 200: { status: "success", data: { employee_details_with_salary_revisions } }
      # Response 404: { status: "error", message: "Resource not found" }
      def show
        render json: ApiResponseService.success(
          data: employee_detail_response(@employee)
        ), status: :ok
      end

      # POST /api/v1/employees
      # Request body: { first_name, last_name, email, department, designation, country, base_salary, currency, date_of_joining }
      # Response 201: { status: "success", message: "Employee created successfully", data: { employee } }
      # Response 422: { status: "error", message: "Validation failed", errors: [...] }
      def create
        employee = Employee.new(employee_params)

        if employee.save
          render json: ApiResponseService.created(
            data: employee_response(employee),
            message: "Employee created successfully"
          ), status: :created
        else
          render json: ApiResponseService.unprocessable_entity(
            errors: employee.errors.full_messages
          ), status: :unprocessable_entity
        end
      end

      # PUT /api/v1/employees/:id
      # Request body: { first_name, last_name, department, designation, country, base_salary, currency, reason }
      # Response 200: { status: "success", message: "Employee updated successfully", data: { employee } }
      # Response 422: { status: "error", message: "Validation failed", errors: [...] }
      # Note: If base_salary changes, a SalaryRevision record is created automatically
      def update
        old_salary = @employee.base_salary

        if @employee.update(employee_params)
          if old_salary != @employee.base_salary
            @employee.salary_revisions.create!(
              old_salary: old_salary,
              new_salary: @employee.base_salary,
              reason: params[:reason] || "Salary revision"
            )
          end

          render json: ApiResponseService.success(
            data: employee_detail_response(@employee),
            message: "Employee updated successfully"
          ), status: :ok
        else
          render json: ApiResponseService.unprocessable_entity(
            errors: @employee.errors.full_messages
          ), status: :unprocessable_entity
        end
      end

      # DELETE /api/v1/employees/:id
      # Response 200: { status: "success", message: "Employee deleted successfully" }
      # Response 404: { status: "error", message: "Resource not found" }
      def destroy
        @employee.destroy
        render json: ApiResponseService.success(
          message: "Employee deleted successfully"
        ), status: :ok
      end

      # GET /api/v1/employees/export
      # Query params: same filters as index (search, department, country, min_salary, max_salary)
      # Response 200: CSV file download with Content-Type text/csv
      def export
        employees = Employee.all
        employees = employees.search_by_name_or_email(params[:search]) if params[:search].present?
        employees = employees.filter_by_department(params[:department]) if params[:department].present?
        employees = employees.filter_by_country(params[:country]) if params[:country].present?
        employees = employees.filter_by_salary_range(params[:min_salary], params[:max_salary]) if params[:min_salary].present? || params[:max_salary].present?

        csv_data = generate_csv(employees)
        send_data csv_data, filename: "employees_#{Date.current}.csv", type: "text/csv"
      end

      private

      def set_employee
        @employee = Employee.find_by(id: params[:id])
        unless @employee
          render json: ApiResponseService.not_found(message: "Employee not found"), status: :not_found
        end
      end

      def employee_params
        params.permit(:first_name, :last_name, :email, :department, :designation, :country, :base_salary, :currency, :date_of_joining)
      end

      def employee_response(employee)
        {
          id: employee.id,
          first_name: employee.first_name,
          last_name: employee.last_name,
          full_name: employee.full_name,
          email: employee.email,
          department: employee.department,
          designation: employee.designation,
          country: employee.country,
          base_salary: employee.base_salary.to_f,
          currency: employee.currency,
          date_of_joining: employee.date_of_joining,
          created_at: employee.created_at,
          updated_at: employee.updated_at
        }
      end

      def employee_detail_response(employee)
        employee_response(employee).merge(
          salary_revisions: employee.salary_revisions.order(created_at: :desc).map { |sr|
            {
              id: sr.id,
              old_salary: sr.old_salary.to_f,
              new_salary: sr.new_salary.to_f,
              reason: sr.reason,
              changed_at: sr.created_at
            }
          }
        )
      end

      def generate_csv(employees)
        require "csv"
        CSV.generate(headers: true) do |csv|
          csv << ["ID", "First Name", "Last Name", "Email", "Department", "Designation", "Country", "Base Salary", "Currency", "Date of Joining"]
          employees.find_each do |employee|
            csv << [employee.id, employee.first_name, employee.last_name, employee.email, employee.department, employee.designation, employee.country, employee.base_salary.to_f, employee.currency, employee.date_of_joining]
          end
        end
      end
    end
  end
end
