import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Form, Input, InputNumber, Select, Button, DatePicker, Space, Typography, message } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { employeesAPI } from "../services/api";

const { Title } = Typography;

export default function NewEmployeePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        date_of_joining: values.date_of_joining.format("YYYY-MM-DD"),
      };
      await employeesAPI.create(payload);
      message.success("Employee created successfully");
      navigate("/employees");
    } catch (error) {
      message.error(
        error.response?.data?.errors?.join(", ") || "Failed to create employee"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate("/employees")}
        style={{ marginBottom: 16 }}
      >
        Back
      </Button>

      <Card>
        <Title level={4}>Add New Employee</Title>
        <Form layout="vertical" onFinish={handleSubmit} style={{ maxWidth: 600 }}>
          <Form.Item name="first_name" label="First Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="last_name" label="Last Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="department" label="Department" rules={[{ required: true }]}>
            <Select>
              {["Engineering", "Sales", "Marketing", "Human Resources", "Finance", "Operations", "Product", "Customer Support", "Legal", "Data Science"].map((d) => (
                <Select.Option key={d} value={d}>{d}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="designation" label="Designation" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="country" label="Country" rules={[{ required: true }]}>
            <Select showSearch>
              {["United States", "India", "United Kingdom", "Germany", "Canada", "Australia", "Singapore", "Japan", "Brazil", "Netherlands", "France"].map((c) => (
                <Select.Option key={c} value={c}>{c}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="base_salary" label="Base Salary" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} min={1} />
          </Form.Item>
          <Form.Item name="currency" label="Currency" rules={[{ required: true }]}>
            <Select>
              {["USD", "INR", "EUR", "GBP", "CAD", "AUD", "SGD", "JPY", "BRL"].map((c) => (
                <Select.Option key={c} value={c}>{c}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="date_of_joining" label="Date of Joining" rules={[{ required: true }]}>
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Create Employee
              </Button>
              <Button onClick={() => navigate("/employees")}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
