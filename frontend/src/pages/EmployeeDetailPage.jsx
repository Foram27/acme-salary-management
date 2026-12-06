import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card, Descriptions, Button, Space, Typography, Spin, Table,
  Modal, Form, Input, InputNumber, Select, message, Tag, Divider,
} from "antd";
import { ArrowLeftOutlined, EditOutlined } from "@ant-design/icons";
import { employeesAPI } from "../services/api";

const { Title, Text } = Typography;

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  const fetchEmployee = async () => {
    try {
      const response = await employeesAPI.get(id);
      setEmployee(response.data.data);
    } catch (error) {
      message.error("Employee not found");
      navigate("/employees");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    form.setFieldsValue({
      first_name: employee.first_name,
      last_name: employee.last_name,
      department: employee.department,
      designation: employee.designation,
      country: employee.country,
      base_salary: employee.base_salary,
      currency: employee.currency,
      reason: "",
    });
    setEditModalOpen(true);
  };

  const handleSave = async (values) => {
    setSaving(true);
    try {
      await employeesAPI.update(id, values);
      message.success("Employee updated successfully");
      setEditModalOpen(false);
      fetchEmployee();
    } catch (error) {
      message.error(
        error.response?.data?.errors?.join(", ") || "Update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  const revisionColumns = [
    {
      title: "Date",
      dataIndex: "changed_at",
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Old Salary",
      dataIndex: "old_salary",
      render: (val) =>
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: employee?.currency || "USD",
          minimumFractionDigits: 0,
        }).format(val),
    },
    {
      title: "New Salary",
      dataIndex: "new_salary",
      render: (val) =>
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: employee?.currency || "USD",
          minimumFractionDigits: 0,
        }).format(val),
    },
    {
      title: "Change",
      key: "change",
      render: (_, record) => {
        const diff = record.new_salary - record.old_salary;
        const pct = ((diff / record.old_salary) * 100).toFixed(1);
        return (
          <Tag color={diff >= 0 ? "green" : "red"}>
            {diff >= 0 ? "+" : ""}
            {pct}%
          </Tag>
        );
      },
    },
    { title: "Reason", dataIndex: "reason" },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!employee) return null;

  const formatSalary = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: employee.currency || "USD",
      minimumFractionDigits: 0,
    }).format(val);

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/employees")}
        >
          Back
        </Button>
        <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
          Edit Employee
        </Button>
      </Space>

      <Card>
        <Title level={4}>
          {employee.first_name} {employee.last_name}
        </Title>
        <Descriptions bordered column={{ xs: 1, sm: 2, lg: 3 }}>
          <Descriptions.Item label="Email">{employee.email}</Descriptions.Item>
          <Descriptions.Item label="Department">
            <Tag color="blue">{employee.department}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Designation">
            {employee.designation}
          </Descriptions.Item>
          <Descriptions.Item label="Country">
            <Tag color="green">{employee.country}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Base Salary">
            <Text strong style={{ fontSize: 16 }}>
              {formatSalary(employee.base_salary)}
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label="Currency">
            {employee.currency}
          </Descriptions.Item>
          <Descriptions.Item label="Date of Joining">
            {new Date(employee.date_of_joining).toLocaleDateString()}
          </Descriptions.Item>
          <Descriptions.Item label="Created">
            {new Date(employee.created_at).toLocaleDateString()}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Divider />

      <Card title="Salary Revision History">
        <Table
          columns={revisionColumns}
          dataSource={employee.salary_revisions || []}
          rowKey="id"
          pagination={false}
          locale={{ emptyText: "No salary revisions yet" }}
        />
      </Card>

      <Modal
        title="Edit Employee"
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="first_name" label="First Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="last_name" label="Last Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="department" label="Department" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="designation" label="Designation" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="country" label="Country" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="base_salary" label="Base Salary" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} min={1} />
          </Form.Item>
          <Form.Item name="currency" label="Currency">
            <Select>
              <Select.Option value="USD">USD</Select.Option>
              <Select.Option value="INR">INR</Select.Option>
              <Select.Option value="EUR">EUR</Select.Option>
              <Select.Option value="GBP">GBP</Select.Option>
              <Select.Option value="CAD">CAD</Select.Option>
              <Select.Option value="AUD">AUD</Select.Option>
              <Select.Option value="SGD">SGD</Select.Option>
              <Select.Option value="JPY">JPY</Select.Option>
              <Select.Option value="BRL">BRL</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="reason" label="Reason for Change">
            <Input placeholder="e.g., Annual review, Promotion" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={saving}>
                Save Changes
              </Button>
              <Button onClick={() => setEditModalOpen(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
