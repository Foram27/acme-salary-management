import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (params) => api.post("/auth/login", params),
  register: (params) => api.post("/auth/register", params),
  me: () => api.get("/auth/me"),
  changePassword: (data) => api.put("/auth/change_password", data),
};

export const employeesAPI = {
  list: (params) => api.get("/employees", { params }),
  get: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post("/employees", data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  export: (params) =>
    api.get("/employees/export", { params, responseType: "blob" }),
};

export const analyticsAPI = {
  summary: () => api.get("/analytics/summary"),
  byDepartment: () => api.get("/analytics/by_department"),
  byCountry: () => api.get("/analytics/by_country"),
  salaryDistribution: () => api.get("/analytics/salary_distribution"),
  departmentsList: () => api.get("/analytics/departments_list"),
  countriesList: () => api.get("/analytics/countries_list"),
};

export default api;
