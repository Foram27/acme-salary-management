module Api
  module V1
    class AnalyticsController < BaseController

      # GET /api/v1/analytics/summary
      # Headers: Authorization: Bearer <token>
      # Response 200: {
      #   status: "success",
      #   data: {
      #     total_employees: 10000,
      #     total_payroll: 500000000.00,
      #     average_salary: 50000.00,
      #     median_salary: 48000.00,
      #     min_salary: 25000.00,
      #     max_salary: 250000.00,
      #     total_departments: 8,
      #     total_countries: 15
      #   }
      # }
      def summary
        stats = {
          total_employees: Employee.count,
          total_payroll: Employee.sum(:base_salary).to_f,
          average_salary: Employee.average(:base_salary).to_f.round(2),
          median_salary: calculate_median_salary,
          min_salary: Employee.minimum(:base_salary).to_f,
          max_salary: Employee.maximum(:base_salary).to_f,
          total_departments: Employee.distinct.count(:department),
          total_countries: Employee.distinct.count(:country)
        }

        render json: ApiResponseService.success(data: stats), status: :ok
      end

      # GET /api/v1/analytics/by_department
      # Headers: Authorization: Bearer <token>
      # Response 200: {
      #   status: "success",
      #   data: [
      #     { department: "Engineering", employee_count: 2500, average_salary: 75000.00, min_salary: 40000, max_salary: 200000, total_payroll: 187500000.00 },
      #     ...
      #   ]
      # }
      def by_department
        data = Employee
          .group(:department)
          .select(
            "department",
            "COUNT(*) as employee_count",
            "ROUND(AVG(base_salary), 2) as average_salary",
            "MIN(base_salary) as min_salary",
            "MAX(base_salary) as max_salary",
            "SUM(base_salary) as total_payroll"
          )
          .order("employee_count DESC")
          .map { |row|
            {
              department: row.department,
              employee_count: row.employee_count,
              average_salary: row.average_salary.to_f,
              min_salary: row.min_salary.to_f,
              max_salary: row.max_salary.to_f,
              total_payroll: row.total_payroll.to_f
            }
          }

        render json: ApiResponseService.success(data: data), status: :ok
      end

      # GET /api/v1/analytics/by_country
      # Headers: Authorization: Bearer <token>
      # Response 200: {
      #   status: "success",
      #   data: [
      #     { country: "United States", employee_count: 3000, average_salary: 85000.00, min_salary: 40000, max_salary: 250000, total_payroll: 255000000.00 },
      #     ...
      #   ]
      # }
      def by_country
        data = Employee
          .group(:country)
          .select(
            "country",
            "COUNT(*) as employee_count",
            "ROUND(AVG(base_salary), 2) as average_salary",
            "MIN(base_salary) as min_salary",
            "MAX(base_salary) as max_salary",
            "SUM(base_salary) as total_payroll"
          )
          .order("employee_count DESC")
          .map { |row|
            {
              country: row.country,
              employee_count: row.employee_count,
              average_salary: row.average_salary.to_f,
              min_salary: row.min_salary.to_f,
              max_salary: row.max_salary.to_f,
              total_payroll: row.total_payroll.to_f
            }
          }

        render json: ApiResponseService.success(data: data), status: :ok
      end

      # GET /api/v1/analytics/salary_distribution
      # Headers: Authorization: Bearer <token>
      # Response 200: {
      #   status: "success",
      #   data: [
      #     { range: "0-30000", count: 500 },
      #     { range: "30001-60000", count: 3200 },
      #     { range: "60001-90000", count: 2800 },
      #     ...
      #   ]
      # }
      def salary_distribution
        ranges = [
          [0, 30_000],
          [30_001, 60_000],
          [60_001, 90_000],
          [90_001, 120_000],
          [120_001, 150_000],
          [150_001, 200_000],
          [200_001, Float::INFINITY]
        ]

        data = ranges.map do |min, max|
          label = max == Float::INFINITY ? "#{min}+" : "#{min}-#{max}"
          count = if max == Float::INFINITY
            Employee.where("base_salary >= ?", min).count
          else
            Employee.where(base_salary: min..max).count
          end
          { range: label, count: count }
        end

        render json: ApiResponseService.success(data: data), status: :ok
      end

      # GET /api/v1/analytics/departments_list
      # Headers: Authorization: Bearer <token>
      # Response 200: { status: "success", data: ["Engineering", "Sales", "HR", ...] }
      def departments_list
        departments = Employee.distinct.pluck(:department).sort
        render json: ApiResponseService.success(data: departments), status: :ok
      end

      # GET /api/v1/analytics/countries_list
      # Headers: Authorization: Bearer <token>
      # Response 200: { status: "success", data: ["United States", "India", "Germany", ...] }
      def countries_list
        countries = Employee.distinct.pluck(:country).sort
        render json: ApiResponseService.success(data: countries), status: :ok
      end

      private

      # Calculates median salary using SQL for performance on large datasets
      def calculate_median_salary
        result = ActiveRecord::Base.connection.execute(
          "SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY base_salary) as median FROM employees"
        )
        result.first["median"].to_f.round(2)
      end
    end
  end
end
