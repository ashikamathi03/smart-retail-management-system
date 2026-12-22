
import React, { useEffect, useMemo, useState } from "react";
import api from "./api";

const emptyForm = {
    supplierName: "",
    email: "",
    phone: "",
    address: "",
    companyName: "",
    status: "Active"
};

function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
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

    const fetchSuppliers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/suppliers");

            setSuppliers(
                Array.isArray(response.data)
                    ? response.data
                    : response.data.suppliers || []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load suppliers. Please check your backend."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const filteredSuppliers = useMemo(() => {
        return suppliers.filter(supplier => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                supplier.supplierName?.toLowerCase().includes(searchText) ||
                supplier.email?.toLowerCase().includes(searchText) ||
                supplier.phone?.toLowerCase().includes(searchText) ||
                supplier.companyName?.toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "All" ||
                supplier.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [suppliers, search, statusFilter]);

    const handleChange = event => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const openAddForm = () => {
        if (!isAdmin) return;

        setForm(emptyForm);
        setEditingId(null);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const openEditForm = supplier => {
        if (!isAdmin) return;

        setForm({
            supplierName: supplier.supplierName || "",
            email: supplier.email || "",
            phone: supplier.phone || "",
            address: supplier.address || "",
            companyName: supplier.companyName || "",
            status: supplier.status || "Active"
        });

        setEditingId(supplier._id);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async event => {
        event.preventDefault();

        if (!isAdmin) return;

        if (
            !form.supplierName.trim() ||
            !form.email.trim() ||
            !form.phone.trim() ||
            !form.companyName.trim()
        ) {
            setError("Please fill in all required supplier fields.");
            return;
        }

        const supplierData = {
            supplierName: form.supplierName.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            companyName: form.companyName.trim(),
            status: form.status
        };

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId) {
                await api.put(
                    `/suppliers/${editingId}`,
                    supplierData
                );
                setSuccess("Supplier updated successfully!");
            } else {
                await api.post("/suppliers", supplierData);
                setSuccess("Supplier added successfully!");
            }

            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);

            await fetchSuppliers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to save supplier. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async supplier => {
        if (!isAdmin) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete ${supplier.supplierName}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/suppliers/${supplier._id}`);

            setSuccess("Supplier deleted successfully!");
            await fetchSuppliers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete supplier."
            );
        }
    };

    const cancelForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
        setError("");
    };

    return (
        <section className="customers-page">
            <div className="customers-heading">
                <div>
                    <span className="eyebrow">SUPPLIER DIRECTORY</span>
                    <h2>Supplier Management</h2>
                    <p>Manage supplier details, companies and contact records.</p>
                </div>

                {isAdmin && (
                    <button
                        className="customer-primary-btn"
                        onClick={openAddForm}
                    >
                        + Add Supplier
                    </button>
                )}
            </div>

            <div className="customer-summary-grid">
                <div className="customer-summary-card">
                    <span>Total Suppliers</span>
                    <strong>{suppliers.length}</strong>
                </div>

                <div className="customer-summary-card">
                    <span>Active Suppliers</span>
                    <strong>
                        {suppliers.filter(s => s.status === "Active").length}
                    </strong>
                </div>

                <div className="customer-summary-card">
                    <span>Inactive Suppliers</span>
                    <strong>
                        {suppliers.filter(s => s.status === "Inactive").length}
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
                                {editingId ? "Update Supplier" : "Add New Supplier"}
                            </h3>
                            <p>Enter the supplier information below.</p>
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
                                Supplier Name *
                                <input
                                    type="text"
                                    name="supplierName"
                                    value={form.supplierName}
                                    onChange={handleChange}
                                    placeholder="Enter supplier name"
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
                                Company Name *
                                <input
                                    type="text"
                                    name="companyName"
                                    value={form.companyName}
                                    onChange={handleChange}
                                    placeholder="Enter company name"
                                    required
                                />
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
                                    placeholder="Enter supplier address"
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
                                        ? "Update Supplier"
                                        : "Save Supplier"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="customer-list-card">
                <div className="customer-list-heading">
                    <div>
                        <h3>All Suppliers</h3>
                        <p>{filteredSuppliers.length} suppliers found</p>
                    </div>

                    <button
                        className="customer-secondary-btn"
                        onClick={fetchSuppliers}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                <div className="customer-filters">
                    <input
                        type="text"
                        placeholder="Search by name, email, phone or company..."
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
                </div>

                {loading ? (
                    <div className="customer-empty-state">
                        Loading suppliers...
                    </div>
                ) : filteredSuppliers.length === 0 ? (
                    <div className="customer-empty-state">
                        <span>♧</span>
                        <h3>No suppliers found</h3>
                        <p>Try changing your search or add a new supplier.</p>
                    </div>
                ) : (
                    <div className="customer-table-wrapper">
                        <table className="customer-table">
                            <thead>
                                <tr>
                                    <th>Supplier</th>
                                    <th>Company</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                    <th>Status</th>
                                    {isAdmin && <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSuppliers.map(supplier => (
                                    <tr key={supplier._id}>
                                        <td className="customer-name-cell">
                                            {supplier.supplierName}
                                        </td>

                                        <td>{supplier.companyName}</td>
                                        <td>{supplier.email}</td>
                                        <td>{supplier.phone}</td>

                                        <td className="customer-address-cell">
                                            {supplier.address || "Not provided"}
                                        </td>

                                        <td>
                                            <span className="customer-gender-tag">
                                                {supplier.status}
                                            </span>
                                        </td>

                                        {isAdmin && (
                                            <td>
                                                <div className="customer-action-buttons">
                                                    <button
                                                        className="customer-edit-btn"
                                                        onClick={() => openEditForm(supplier)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="customer-delete-btn"
                                                        onClick={() => handleDelete(supplier)}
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

export default Suppliers;
