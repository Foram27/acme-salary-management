import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Table, Input, Select, Button, Space, Card, Row, Col,
  Typography, message, Popconfirm, Tag, Slider,
} from "antd";
import {
  SearchOutlined, DownloadOutlined, PlusOutlined,
  EditOutlined, DeleteOutlined, EyeOutlined, ClearOutlined,
} from "@ant-design/icons";
import { employeesAPI, analyticsAPI } from "../services/api";

const { Title } = Typography;

export default function EmployeesPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [countries, setCountries] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1, pageSize: 25, total: 0,
  });
  const [filters, setFilters] = useState({
    search: "", department: "", country: "",
    min_salary: "", max_salary: "",
    sort_by: "created_at", sort_order: "desc",
  });
  const [salaryInputs, setSalaryInputs] = useState({ min_salary: "", max_salary: "" });
  const debounceRef = useRef(null);

  const handleSalaryChange = (field, value) => {
    setSalaryInputs((prev) => ({ ...prev, [field]: value }));
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setFilters((prev) => ({ ...prev, [field]: value }));
    }, 600);
  };

  const hasActiveFilters = filters.search || filters.department || filters.country || filters.min_salary || filters.max_salary;

  const clearFilters = () => {
    setFilters({
      search: "", department: "", country: "",
      min_salary: "", max_salary: "",
      sort_by: "created_at", sort_order: "desc",
    });
    setSalaryInputs({ min_salary: "", max_salary: "" });
  };

  const fetchEmployees = useCallback(async (page = 1, pageSize = 25) => {
    setLoading(true);
    try {
      const params = {
        page,
        per_page: pageSize,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== "")
        ),
      };
      const response = await employeesAPI.list(params);
      setEmployees(response.data.data);
      setPagination({
        current: response.data.meta.current_page,
        pageSize: response.data.meta.per_page,
        total: response.data.meta.total_count,
      });
    } catch (error) {
      message.error("Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [deptRes, countryRes] = await Promise.all([
          analyticsAPI.departmentsList(),
          analyticsAPI.countriesList(),
        ]);
        setDepartments(deptRes.data.data);
        setCountries(countryRes.data.data);
      } catch (error) {
        console.error("Failed to fetch filter options");
      }
    };
    fetchFilters();
  }, []);

  const handleTableChange = (pag, _, sorter) => {
    if (sorter.field) {
      setFilters((prev) => ({
        ...prev,
        sort_by: sorter.field,
        sort_order: sorter.order === "ascend" ? "asc" : "desc",
      }));
    }
    fetchEmployees(pag.current, pag.pageSize);
  };

  const handleDelete = async (id) => {
    try {
      await employeesAPI.delete(id);
      message.success("Employee deleted");
      fetchEmployees(pagination.current, pagination.pageSize);
    } catch (error) {
      message.error("Failed to delete employee");
    }
  };

  const handleExport = async () => {
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== "")
      );
      const response = await employeesAPI.export(params);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `employees_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      message.success("CSV exported successfully");
    } catch (error) {
      message.error("Failed to export CSV");
    }
  };

  const columns = [
    {
      title: "Name",
      key: "name",
      sorter: true,
      render: (_, record) => `${record.first_name} ${record.last_name}`,
    },
    { title: "Email", dataIndex: "email", key: "email", ellipsis: true },
    {
      title: "Department",
      dataIndex: "department",
      key: "department",
      render: (dept) => <Tag color="blue">{dept}</Tag>,
    },
    { title: "Designation", dataIndex: "designation", key: "designation", ellipsis: true },
    {
      title: "Country",
      dataIndex: "country",
      key: "country",
      render: (country) => <Tag color="green">{country}</Tag>,
    },
    {
      title: "Salary",
      dataIndex: "base_salary",
      key: "base_salary",
      sorter: true,
      render: (salary, record) =>
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: record.currency || "USD",
          minimumFractionDigits: 0,
        }).format(salary),
    },
    {
      title: "Joined",
      dataIndex: "date_of_joining",
      key: "date_of_joining",
      sorter: true,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Actions",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/employees/${record.id}`)}
            size="small"
          />
          <Popconfirm
            title="Delete this employee?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16, gap: 12 }} wrap className="employee-header">
        <Title level={4} style={{ margin: 0 }}>Employees</Title>
        <Space wrap>
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            Export CSV
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/employees/new")}
          >
            Add Employee
          </Button>
        </Space>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} sm={8}>
            <Input
              placeholder="Search by name or email..."
              prefix={<SearchOutlined />}
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              allowClear
            />
          </Col>
          <Col xs={12} sm={4}>
            <Select
              placeholder="Department"
              value={filters.department || undefined}
              onChange={(val) =>
                setFilters((prev) => ({ ...prev, department: val || "" }))
              }
              allowClear
              style={{ width: "100%" }}
            >
              {departments.map((d) => (
                <Select.Option key={d} value={d}>{d}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={12} sm={4}>
            <Select
              placeholder="Country"
              value={filters.country || undefined}
              onChange={(val) =>
                setFilters((prev) => ({ ...prev, country: val || "" }))
              }
              allowClear
              style={{ width: "100%" }}
            >
              {countries.map((c) => (
                <Select.Option key={c} value={c}>{c}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={8}>
            <Space wrap>
              <Input
                placeholder="Min salary"
                type="number"
                value={salaryInputs.min_salary}
                onChange={(e) => handleSalaryChange("min_salary", e.target.value)}
                style={{ width: 110 }}
              />
              <span>to</span>
              <Input
                placeholder="Max salary"
                type="number"
                value={salaryInputs.max_salary}
                onChange={(e) => handleSalaryChange("max_salary", e.target.value)}
                style={{ width: 110 }}
              />
              {hasActiveFilters && (
                <Button
                  icon={<ClearOutlined />}
                  onClick={clearFilters}
                  size="small"
                  type="link"
                  danger
                >
                  Clear
                </Button>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      <Table
        columns={columns}
        dataSource={employees}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} employees`,
        }}
        onChange={handleTableChange}
        scroll={{ x: 900 }}
      />
    </div>
  );
}
