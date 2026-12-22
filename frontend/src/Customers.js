import React, { useEffect, useMemo, useState } from "react";
import api from "./api";

const emptyForm = {
    customerName: "",
    email: "",
    phone: "",
    address: "",
    gender: ""
};

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [genderFilter, setGenderFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch all customers
    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/customers");

            setCustomers(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load customers. Please check your backend server."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    // Search and filter customers
    const filteredCustomers = useMemo(() => {
        return customers.filter(customer => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                customer.customerName?.toLowerCase().includes(searchText) ||
                customer.email?.toLowerCase().includes(searchText) ||
                customer.phone?.toLowerCase().includes(searchText);

            const matchesGender =
                genderFilter === "All" ||
                customer.gender === genderFilter;

            return matchesSearch && matchesGender;
        });
    }, [customers, search, genderFilter]);

    // Handle form input changes
    const handleChange = event => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Open add customer form
    const openAddForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Open edit customer form
    const openEditForm = customer => {
        setForm({
            customerName: customer.customerName || "",
            email: customer.email || "",
            phone: customer.phone || "",
            address: customer.address || "",
            gender: customer.gender || ""
        });

        setEditingId(customer._id);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Add or update customer
    const handleSubmit = async event => {
        event.preventDefault();

        if (
            !form.customerName.trim() ||
            !form.email.trim() ||
            !form.phone.trim() ||
            !form.gender
        ) {
            setError("Please fill in all required customer fields.");
            return;
        }

        const customerData = {
            customerName: form.customerName.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            gender: form.gender
        };

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId) {
                await api.put(
                    `/customers/${editingId}`,
                    customerData
                );

                setSuccess("Customer updated successfully!");
            } else {
                await api.post("/customers", customerData);

                setSuccess("Customer added successfully!");
            }

            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);

            await fetchCustomers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to save customer. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete customer
    const handleDelete = async customer => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${customer.customerName}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/customers/${customer._id}`);

            setSuccess("Customer deleted successfully!");

            await fetchCustomers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete customer."
            );
        }
    };

    // Cancel customer form
    const cancelForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
        setError("");
    };

    return (
        <section className="customers-page">

            {/* Page Heading */}
            <div className="customers-heading">
                <div>
                    <span className="eyebrow">CUSTOMER DIRECTORY</span>
                    <h2>Customer Management</h2>
                    <p>Manage your customer details and records.</p>
                </div>

                <button
                    className="customer-primary-btn"
                    onClick={openAddForm}
                >
                    + Add Customer
                </button>
            </div>

            {/* Customer Summary */}
            <div className="customer-summary-grid">

                <div className="customer-summary-card">
                    <span>Total Customers</span>
                    <strong>{customers.length}</strong>
                </div>

                <div className="customer-summary-card">
                    <span>Male Customers</span>
                    <strong>
                        {
                            customers.filter(
                                c => c.gender === "Male"
                            ).length
                        }
                    </strong>
                </div>

                <div className="customer-summary-card">
                    <span>Female Customers</span>
                    <strong>
                        {
                            customers.filter(
                                c => c.gender === "Female"
                            ).length
                        }
                    </strong>
                </div>

                <div className="customer-summary-card">
                    <span>Other</span>
                    <strong>
                        {
                            customers.filter(
                                c => c.gender === "Other"
                            ).length
                        }
                    </strong>
                </div>

            </div>

            {/* Alerts */}
            {error && (
                <div className="customer-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="customer-alert success">
                    {success}
                </div>
            )}

            {/* Add / Edit Customer Form */}
            {showForm && (
                <div className="customer-form-card">

                    <div className="customer-form-heading">
                        <div>
                            <h3>
                                {editingId
                                    ? "Update Customer"
                                    : "Add New Customer"}
                            </h3>

                            <p>Enter the customer information below.</p>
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
                                Customer Name *

                                <input
                                    type="text"
                                    name="customerName"
                                    value={form.customerName}
                                    onChange={handleChange}
                                    placeholder="Enter customer name"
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
                                Gender *

                                <select
                                    name="gender"
                                    value={form.gender}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select Gender
                                    </option>

                                    <option value="Male">
                                        Male
                                    </option>

                                    <option value="Female">
                                        Female
                                    </option>

                                    <option value="Other">
                                        Other
                                    </option>
                                </select>
                            </label>

                            <label className="customer-address-field">
                                Address

                                <textarea
                                    name="address"
                                    value={form.address}
                                    onChange={handleChange}
                                    placeholder="Enter customer address"
                                    rows="3"
                                />
                            </label>

                        </div>

                        {/* Form Actions */}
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
                                        ? "Update Customer"
                                        : "Save Customer"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* Customer List */}
            <div className="customer-list-card">

                <div className="customer-list-heading">
                    <div>
                        <h3>All Customers</h3>
                        <p>
                            {filteredCustomers.length} customers found
                        </p>
                    </div>

                    <button
                        className="customer-secondary-btn"
                        onClick={fetchCustomers}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                {/* Search and Gender Filter */}
                <div className="customer-filters">

                    <input
                        type="text"
                        placeholder="Search by name, email or phone..."
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                    />

                    <select
                        value={genderFilter}
                        onChange={event =>
                            setGenderFilter(event.target.value)
                        }
                    >
                        <option value="All">All Genders</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                    </select>

                </div>

                {/* Loading and Empty States */}
                {loading ? (
                    <div className="customer-empty-state">
                        Loading customers...
                    </div>
                ) : filteredCustomers.length === 0 ? (
                    <div className="customer-empty-state">
                        <span>♙</span>
                        <h3>No customers found</h3>
                        <p>
                            Try changing your search or add a new customer.
                        </p>
                    </div>
                ) : (

                    /* Customers Table */
                    <div className="customer-table-wrapper">

                        <table className="customer-table">

                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Gender</th>
                                    <th>Address</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredCustomers.map(customer => (
                                    <tr key={customer._id}>

                                        <td className="customer-name-cell">
                                            {customer.customerName}
                                        </td>

                                        <td>
                                            {customer.email}
                                        </td>

                                        <td>
                                            {customer.phone}
                                        </td>

                                        <td>
                                            <span className="customer-gender-tag">
                                                {customer.gender}
                                            </span>
                                        </td>

                                        <td className="customer-address-cell">
                                            {customer.address || "Not provided"}
                                        </td>

                                        <td>
                                            <div className="customer-action-buttons">

                                                <button
                                                    className="customer-edit-btn"
                                                    onClick={() =>
                                                        openEditForm(customer)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="customer-delete-btn"
                                                    onClick={() =>
                                                        handleDelete(customer)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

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

export default Customers;