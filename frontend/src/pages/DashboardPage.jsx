import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Col, Card, Statistic, Spin, Typography, Select, Space, Table, Tag, Avatar } from "antd";
import {
  TeamOutlined, DollarOutlined, GlobalOutlined, BankOutlined,
  RiseOutlined, FallOutlined, UserOutlined, CrownOutlined,
  FilterOutlined, ClearOutlined,
} from "@ant-design/icons";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import { analyticsAPI, employeesAPI } from "../services/api";

const { Title, Text } = Typography;
const COLORS = [
  "#1677ff", "#52c41a", "#faad14", "#f5222d", "#722ed1",
  "#13c2c2", "#eb2f96", "#fa8c16", "#2f54eb", "#a0d911",
];

const STAT_CARDS = [
  { key: "total_employees", title: "Total Employees", icon: <TeamOutlined />, color: "#1677ff", bg: "linear-gradient(135deg, #e6f4ff 0%, #bae0ff 100%)" },
  { key: "total_payroll", title: "Total Payroll", icon: <DollarOutlined />, color: "#52c41a", bg: "linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)", isCurrency: true },
  { key: "average_salary", title: "Average Salary", icon: <RiseOutlined />, color: "#722ed1", bg: "linear-gradient(135deg, #f9f0ff 0%, #efdbff 100%)", isCurrency: true },
  { key: "median_salary", title: "Median Salary", icon: <DollarOutlined />, color: "#faad14", bg: "linear-gradient(135deg, #fffbe6 0%, #fff1b8 100%)", isCurrency: true },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [byDepartment, setByDepartment] = useState([]);
  const [byCountry, setByCountry] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [topEarners, setTopEarners] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [countries, setCountries] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [summaryRes, deptRes, countryRes, distRes, topRes, deptListRes, countryListRes] = await Promise.all([
        analyticsAPI.summary(),
        analyticsAPI.byDepartment(),
        analyticsAPI.byCountry(),
        analyticsAPI.salaryDistribution(),
        employeesAPI.list({ sort_by: "base_salary", sort_order: "desc", per_page: 5 }),
        analyticsAPI.departmentsList(),
        analyticsAPI.countriesList(),
      ]);
      setSummary(summaryRes.data.data);
      setByDepartment(deptRes.data.data);
      setByCountry(countryRes.data.data);
      setDistribution(distRes.data.data);
      setTopEarners(topRes.data.data);
      setDepartments(deptListRes.data.data);
      setCountries(countryListRes.data.data);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency", currency: "USD",
      minimumFractionDigits: 0, maximumFractionDigits: 0,
    }).format(value);

  const filteredDepartments = selectedDept
    ? byDepartment.filter((d) => d.department === selectedDept)
    : byDepartment;

  const filteredCountries = selectedCountry
    ? byCountry.filter((c) => c.country === selectedCountry)
    : byCountry;

  // Recalculate stats when filters are active
  const isFiltered = selectedDept || selectedCountry;
  const filteredStats = (() => {
    if (!isFiltered) return summary;

    // Use whichever filtered dataset is active to compute stats
    let source = byDepartment;
    if (selectedDept) source = source.filter((d) => d.department === selectedDept);
    if (selectedCountry) {
      // When country is also selected, use country data instead
      source = byCountry.filter((c) => c.country === selectedCountry);
    }

    const totalEmployees = source.reduce((sum, r) => sum + r.employee_count, 0);
    const totalPayroll = source.reduce((sum, r) => sum + r.total_payroll, 0);
    const avgSalary = totalEmployees > 0 ? totalPayroll / totalEmployees : 0;

    return {
      total_employees: totalEmployees,
      total_payroll: totalPayroll,
      average_salary: Math.round(avgSalary * 100) / 100,
      median_salary: summary?.median_salary, // median can't be computed client-side accurately
      min_salary: source.length > 0 ? Math.min(...source.map((r) => r.min_salary)) : 0,
      max_salary: source.length > 0 ? Math.max(...source.map((r) => r.max_salary)) : 0,
      total_departments: selectedDept ? 1 : summary?.total_departments,
      total_countries: selectedCountry ? 1 : summary?.total_countries,
    };
  })();

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 20, gap: 12 }} wrap>
        <Title level={4} style={{ margin: 0 }}>Salary Analytics Dashboard</Title>
        <Space wrap className="dashboard-filters">
          <FilterOutlined style={{ color: "#8c8c8c" }} />
          <Select
            placeholder="All Departments"
            value={selectedDept}
            onChange={setSelectedDept}
            allowClear
            style={{ width: 180 }}
          >
            {departments.map((d) => (
              <Select.Option key={d} value={d}>{d}</Select.Option>
            ))}
          </Select>
          <Select
            placeholder="All Countries"
            value={selectedCountry}
            onChange={setSelectedCountry}
            allowClear
            style={{ width: 180 }}
          >
            {countries.map((c) => (
              <Select.Option key={c} value={c}>{c}</Select.Option>
            ))}
          </Select>
          {(selectedDept || selectedCountry) && (
            <Button
              icon={<ClearOutlined />}
              onClick={() => { setSelectedDept(null); setSelectedCountry(null); }}
              size="small"
              type="link"
              danger
            >
              Clear
            </Button>
          )}
        </Space>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {STAT_CARDS.map((card) => (
          <Col xs={24} sm={12} lg={6} key={card.key}>
            <Card
              style={{ background: card.bg, border: "none", borderRadius: 12 }}
              styles={{ body: { padding: "20px 24px" } }}
            >
              <Statistic
                title={<span style={{ color: "#595959", fontWeight: 500 }}>{card.title}</span>}
                value={filteredStats?.[card.key]}
                prefix={<span style={{ color: card.color }}>{card.icon}</span>}
                formatter={(val) => card.isCurrency ? formatCurrency(val) : val?.toLocaleString()}
                valueStyle={{ color: card.color, fontWeight: 700 }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8} lg={4}>
          <Card style={{ borderRadius: 12, borderLeft: "4px solid #52c41a" }}>
            <Statistic title="Min Salary" value={filteredStats?.min_salary} formatter={(v) => formatCurrency(v)} valueStyle={{ fontSize: 18 }} />
          </Card>
        </Col>
        <Col xs={24} sm={8} lg={4}>
          <Card style={{ borderRadius: 12, borderLeft: "4px solid #faad14" }}>
            <Statistic title="Max Salary" value={filteredStats?.max_salary} formatter={(v) => formatCurrency(v)} valueStyle={{ fontSize: 18 }} />
          </Card>
        </Col>
        <Col xs={24} sm={8} lg={4}>
          <Card style={{ borderRadius: 12, borderLeft: "4px solid #1677ff" }}>
            <Statistic title="Countries" value={filteredStats?.total_countries} prefix={<GlobalOutlined />} valueStyle={{ fontSize: 18 }} />
          </Card>
        </Col>
        <Col xs={24} sm={8} lg={4}>
          <Card style={{ borderRadius: 12, borderLeft: "4px solid #722ed1" }}>
            <Statistic title="Departments" value={filteredStats?.total_departments} prefix={<BankOutlined />} valueStyle={{ fontSize: 18 }} />
          </Card>
        </Col>
        <Col xs={24} sm={16} lg={8}>
          <Card
            title={<span><CrownOutlined style={{ color: "#faad14" }} /> Top 5 Highest Paid</span>}
            style={{ borderRadius: 12 }}
            styles={{ body: { padding: "8px 16px" } }}
            size="small"
          >
            {topEarners.map((emp, i) => (
              <div
                key={emp.id}
                style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "6px 0", borderBottom: i < 4 ? "1px solid #f0f0f0" : "none",
                  cursor: "pointer",
                }}
                onClick={() => navigate(`/employees/${emp.id}`)}
              >
                <Space>
                  <Avatar size="small" style={{ backgroundColor: COLORS[i] }}>
                    {i + 1}
                  </Avatar>
                  <Text style={{ fontSize: 13 }}>{emp.full_name}</Text>
                  <Tag color="blue" style={{ fontSize: 11 }}>{emp.department}</Tag>
                </Space>
                <Text strong style={{ fontSize: 13 }}>
                  {new Intl.NumberFormat("en-US", {
                    style: "currency", currency: emp.currency || "USD",
                    minimumFractionDigits: 0,
                  }).format(emp.base_salary)}
                </Text>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Average Salary by Department" style={{ borderRadius: 12 }}>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={filteredDepartments} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="department" width={120} fontSize={12} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="average_salary" radius={[0, 4, 4, 0]}>
                  {filteredDepartments.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Headcount by Department" style={{ borderRadius: 12 }}>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={filteredDepartments}
                  dataKey="employee_count"
                  nameKey="department"
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  innerRadius={60}
                  label={({ department, percent }) =>
                    `${department} (${(percent * 100).toFixed(0)}%)`
                  }
                  labelLine={true}
                  fontSize={11}
                >
                  {filteredDepartments.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Average Salary by Country" style={{ borderRadius: 12 }}>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={filteredCountries} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="country" width={120} fontSize={12} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="average_salary" radius={[0, 4, 4, 0]}>
                  {filteredCountries.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Salary Distribution" style={{ borderRadius: 12 }}>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={distribution}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#722ed1" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#722ed1" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" fontSize={11} angle={-20} textAnchor="end" height={60} />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#722ed1" fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="Payroll & Headcount by Country" style={{ borderRadius: 12 }}>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={filteredCountries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="country" fontSize={11} angle={-20} textAnchor="end" height={60} />
                <YAxis yAxisId="left" tickFormatter={(v) => `$${(v / 1000000).toFixed(0)}M`} />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip formatter={(v, name) => name === "total_payroll" ? formatCurrency(v) : v} />
                <Bar yAxisId="left" dataKey="total_payroll" fill="#faad14" radius={[4, 4, 0, 0]} name="Total Payroll" />
                <Bar yAxisId="right" dataKey="employee_count" fill="#1677ff" radius={[4, 4, 0, 0]} name="Headcount" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
