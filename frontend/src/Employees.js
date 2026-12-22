
import React, { useEffect, useMemo, useState } from "react";
import api from "./api";

const emptyForm = {
    employeeName: "",
    email: "",
    phone: "",
    address: "",
    designation: "",
    department: "",
    salary: "",
    joiningDate: new Date().toISOString().split("T")[0],
    role: "Staff",
    status: "Active"
};

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [roleFilter, setRoleFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    let currentUser = {};

    try {
        currentUser = JSON.parse(
            localStorage.getItem("smartRetailUser") || "{}"
        );
    } catch {
        currentUser = {};
    }

    const isAdmin = currentUser.role === "Admin";

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/employees");

            setEmployees(
                Array.isArray(response.data)
                    ? response.data
                    : response.data.employees || []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load employees. Please check your backend."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const filteredEmployees = useMemo(() => {
        return employees.filter(employee => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                employee.employeeName?.toLowerCase().includes(searchText) ||
                employee.email?.toLowerCase().includes(searchText) ||
                employee.phone?.toLowerCase().includes(searchText) ||
                employee.designation?.toLowerCase().includes(searchText) ||
                employee.department?.toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "All" ||
                employee.status === statusFilter;

            const matchesRole =
                roleFilter === "All" ||
                employee.role === roleFilter;

            return matchesSearch && matchesStatus && matchesRole;
        });
    }, [employees, search, statusFilter, roleFilter]);

    const handleChange = event => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const openAddForm = () => {
        if (!isAdmin) return;

        setForm({
            ...emptyForm,
            joiningDate: new Date().toISOString().split("T")[0]
        });
        setEditingId(null);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const openEditForm = employee => {
        if (!isAdmin) return;

        setForm({
            employeeName: employee.employeeName || "",
            email: employee.email || "",
            phone: employee.phone || "",
            address: employee.address || "",
            designation: employee.designation || "",
            department: employee.department || "",
            salary: employee.salary ?? "",
            joiningDate: employee.joiningDate
                ? new Date(employee.joiningDate).toISOString().split("T")[0]
                : "",
            role: employee.role || "Staff",
            status: employee.status || "Active"
        });

        setEditingId(employee._id);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async event => {
        event.preventDefault();

        if (!isAdmin) return;

        if (
            !form.employeeName.trim() ||
            !form.email.trim() ||
            !form.phone.trim() ||
            !form.designation.trim() ||
            !form.department.trim() ||
            form.salary === "" ||
            Number(form.salary) < 0 ||
            !form.joiningDate
        ) {
            setError("Please enter all required employee details correctly.");
            return;
        }

        const employeeData = {
            employeeName: form.employeeName.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            designation: form.designation.trim(),
            department: form.department.trim(),
            salary: Number(form.salary),
            joiningDate: form.joiningDate,
            role: form.role,
            status: form.status
        };

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId) {
                await api.put(`/employees/${editingId}`, employeeData);
                setSuccess("Employee updated successfully!");
            } else {
                await api.post("/employees", employeeData);
                setSuccess("Employee added successfully!");
            }

            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);

            await fetchEmployees();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to save employee. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async employee => {
        if (!isAdmin) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete ${employee.employeeName}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/employees/${employee._id}`);

            setSuccess("Employee deleted successfully!");
            await fetchEmployees();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete employee."
            );
        }
    };

    const cancelForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
        setError("");
    };

    const formatDate = date => {
        if (!date) return "Not provided";

        return new Date(date).toLocaleDateString("en-IN");
    };

    const formatSalary = salary => {
        return Number(salary || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        });
    };

    return (
        <section className="customers-page">
            <div className="customers-heading">
                <div>
                    <span className="eyebrow">EMPLOYEE DIRECTORY</span>
                    <h2>Employee Management</h2>
                    <p>Manage employee information, roles and work details.</p>
                </div>

                {isAdmin && (
                    <button
                        className="customer-primary-btn"
                        onClick={openAddForm}
                    >
                        + Add Employee
                    </button>
                )}
            </div>

            <div className="customer-summary-grid">
                <div className="customer-summary-card">
                    <span>Total Employees</span>
                    <strong>{employees.length}</strong>
                </div>

                <div className="customer-summary-card">
                    <span>Active Employees</span>
                    <strong>
                        {employees.filter(e => e.status === "Active").length}
                    </strong>
                </div>

                <div className="customer-summary-card">
                    <span>Inactive Employees</span>
                    <strong>
                        {employees.filter(e => e.status === "Inactive").length}
                    </strong>
                </div>

                <div className="customer-summary-card">
                    <span>Managers</span>
                    <strong>
                        {employees.filter(e => e.role === "Manager").length}
                    </strong>
                </div>
            </div>

            {error && (
                <div className="customer-alert error">{error}</div>
            )}

            {success && (
                <div className="customer-alert success">{success}</div>
            )}

            {isAdmin && showForm && (
                <div className="customer-form-card">
                    <div className="customer-form-heading">
                        <div>
                            <h3>
                                {editingId ? "Update Employee" : "Add New Employee"}
                            </h3>
                            <p>Enter the employee information below.</p>
                        </div>

                        <button
                            type="button"
                            className="customer-close-btn"
                            onClick={cancelForm}
                        >
                            ✕
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="customer-form-grid">
                            <label>
                                Employee Name *
                                <input
                                    type="text"
                                    name="employeeName"
                                    value={form.employeeName}
                                    onChange={handleChange}
                                    placeholder="Enter employee name"
                                    required
                                />
                            </label>

                            <label>
                                Email Address *
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="example@email.com"
                                    required
                                />
                            </label>

                            <label>
                                Phone Number *
                                <input
                                    type="tel"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    required
                                />
                            </label>

                            <label>
                                Designation *
                                <input
                                    type="text"
                                    name="designation"
                                    value={form.designation}
                                    onChange={handleChange}
                                    placeholder="e.g. Sales Executive"
                                    required
                                />
                            </label>

                            <label>
                                Department *
                                <input
                                    type="text"
                                    name="department"
                                    value={form.department}
                                    onChange={handleChange}
                                    placeholder="e.g. Sales"
                                    required
                                />
                            </label>

                            <label>
                                Salary (₹) *
                                <input
                                    type="number"
                                    name="salary"
                                    value={form.salary}
                                    onChange={handleChange}
                                    placeholder="Enter salary"
                                    min="0"
                                    required
                                />
                            </label>

                            <label>
                                Joining Date *
                                <input
                                    type="date"
                                    name="joiningDate"
                                    value={form.joiningDate}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label>
                                Role *
                                <select
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Admin">Admin</option>
                                    <option value="Manager">Manager</option>
                                    <option value="Cashier">Cashier</option>
                                    <option value="Staff">Staff</option>
                                </select>
                            </label>

                            <label>
                                Status
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </label>

                            <label className="customer-address-field">
                                Address
                                <textarea
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    placeholder="Enter employee address"
                                    rows="3"
                                />
                            </label>
                        </div>

                        <div className="customer-form-actions">
                            <button
                                type="button"
                                className="customer-secondary-btn"
                                onClick={cancelForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="customer-primary-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Employee"
                                        : "Save Employee"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="customer-list-card">
                <div className="customer-list-heading">
                    <div>
                        <h3>All Employees</h3>
                        <p>{filteredEmployees.length} employees found</p>
                    </div>

                    <button
                        className="customer-secondary-btn"
                        onClick={fetchEmployees}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                <div className="customer-filters">
                    <input
                        type="text"
                        placeholder="Search by name, email, phone or department..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    <select
                        value={statusFilter}
                        onChange={event => setStatusFilter(event.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>

                    <select
                        value={roleFilter}
                        onChange={event => setRoleFilter(event.target.value)}
                    >
                        <option value="All">All Roles</option>
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                        <option value="Cashier">Cashier</option>
                        <option value="Staff">Staff</option>
                    </select>
                </div>

                {loading ? (
                    <div className="customer-empty-state">
                        Loading employees...
                    </div>
                ) : filteredEmployees.length === 0 ? (
                    <div className="customer-empty-state">
                        <span>♙</span>
                        <h3>No employees found</h3>
                        <p>Try changing your search or add a new employee.</p>
                    </div>
                ) : (
                    <div className="customer-table-wrapper">
                        <table className="customer-table">
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Contact</th>
                                    <th>Designation</th>
                                    <th>Department</th>
                                    <th>Salary</th>
                                    <th>Joining Date</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    {isAdmin && <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {filteredEmployees.map(employee => (
                                    <tr key={employee._id}>
                                        <td className="customer-name-cell">
                                            {employee.employeeName}
                                        </td>

                                        <td>
                                            {employee.email}
                                            <br />
                                            {employee.phone}
                                        </td>

                                        <td>{employee.designation}</td>
                                        <td>{employee.department}</td>
                                        <td>{formatSalary(employee.salary)}</td>
                                        <td>{formatDate(employee.joiningDate)}</td>

                                        <td>
                                            <span className="customer-gender-tag">
                                                {employee.role}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="customer-gender-tag">
                                                {employee.status}
                                            </span>
                                        </td>

                                        {isAdmin && (
                                            <td>
                                                <div className="customer-action-buttons">
                                                    <button
                                                        className="customer-edit-btn"
                                                        onClick={() => openEditForm(employee)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="customer-delete-btn"
                                                        onClick={() => handleDelete(employee)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}

export default Employees;
