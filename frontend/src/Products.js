
import React, { useEffect, useMemo, useState } from "react";
import api from "./api";

const emptyForm = {
    productName: "",
    productCode: "",
    category: "",
    price: "",
    quantity: "",
    supplier: "",
    expiryDate: ""
};

function Products() {
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Get logged-in user's role
    let currentUser = {};

    try {
        currentUser = JSON.parse(
            localStorage.getItem("smartRetailUser") || "{}"
        );
    } catch {
        currentUser = {};
    }

    const isAdmin = currentUser.role === "Admin";

    // Fetch all products
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/products");

            setProducts(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load products. Please check your backend server."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Get product categories
    const categories = useMemo(
        () => [
            "All",
            ...new Set(
                products
                    .map(product => product.category)
                    .filter(Boolean)
            )
        ],
        [products]
    );

    // Search and filter products
    const filteredProducts = products.filter(product => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            product.productName?.toLowerCase().includes(searchText) ||
            product.productCode?.toLowerCase().includes(searchText) ||
            product.supplier?.toLowerCase().includes(searchText);

        const matchesCategory =
            categoryFilter === "All" ||
            product.category === categoryFilter;

        return matchesSearch && matchesCategory;
    });

    // Format currency
    const formatCurrency = amount =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount || 0);

    // Handle form input changes
    const handleChange = event => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Open add product form
    const openAddForm = () => {
        if (!isAdmin) return;

        setForm(emptyForm);
        setEditingId(null);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Open edit product form
    const openEditForm = product => {
        if (!isAdmin) return;

        setForm({
            productName: product.productName || "",
            productCode: product.productCode || "",
            category: product.category || "",
            price: product.price ?? "",
            quantity: product.quantity ?? "",
            supplier: product.supplier || "",
            expiryDate: product.expiryDate
                ? new Date(product.expiryDate).toISOString().slice(0, 10)
                : ""
        });

        setEditingId(product._id);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Add or update product
    const handleSubmit = async event => {
        event.preventDefault();

        if (!isAdmin) return;

        if (
            !form.productName.trim() ||
            !form.productCode.trim() ||
            !form.category.trim() ||
            form.price === "" ||
            form.quantity === ""
        ) {
            setError("Please fill in all required product fields.");
            return;
        }

        if (Number(form.price) < 0 || Number(form.quantity) < 0) {
            setError("Price and quantity cannot be negative.");
            return;
        }

        const productData = {
            productName: form.productName.trim(),
            productCode: form.productCode.trim(),
            category: form.category.trim(),
            price: Number(form.price),
            quantity: Number(form.quantity),
            supplier: form.supplier.trim() || "Not specified",
            expiryDate: form.expiryDate || null
        };

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId) {
                await api.put(
                    `/products/${editingId}`,
                    productData
                );

                setSuccess("Product updated successfully!");
            } else {
                await api.post("/products", productData);

                setSuccess("Product added successfully!");
            }

            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);

            await fetchProducts();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to save product. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete product
    const handleDelete = async product => {
        if (!isAdmin) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete ${product.productName}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/products/${product._id}`);

            setSuccess("Product deleted successfully!");

            await fetchProducts();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };

    // Cancel product form
    const cancelForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
        setError("");
    };

    return (
        <section className="products-page">

            {/* Page Heading */}
            <div className="products-heading">
                <div>
                    <span className="eyebrow">PRODUCT CATALOGUE</span>
                    <h2>Product Management</h2>
                    <p>Add, update and manage your products.</p>
                </div>

                {isAdmin && (
                    <button
                        className="product-primary-btn"
                        onClick={openAddForm}
                    >
                        + Add Product
                    </button>
                )}
            </div>

            {/* Product Summary */}
            <div className="product-summary-grid">

                <div className="product-summary-card">
                    <span>Total Products</span>
                    <strong>{products.length}</strong>
                </div>

                <div className="product-summary-card">
                    <span>Total Categories</span>
                    <strong>{categories.length - 1}</strong>
                </div>

                <div className="product-summary-card">
                    <span>Total Units in Stock</span>
                    <strong>
                        {products.reduce(
                            (total, product) =>
                                total + Number(product.quantity || 0),
                            0
                        )}
                    </strong>
                </div>

                <div className="product-summary-card">
                    <span>Low Stock Items</span>
                    <strong>
                        {
                            products.filter(
                                product => Number(product.quantity) <= 10
                            ).length
                        }
                    </strong>
                </div>

            </div>

            {/* Alerts */}
            {error && (
                <div className="product-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="product-alert success">
                    {success}
                </div>
            )}

            {/* Add / Edit Product Form */}
            {isAdmin && showForm && (
                <div className="product-form-card">

                    <div className="product-form-heading">
                        <div>
                            <h3>
                                {editingId
                                    ? "Update Product"
                                    : "Add New Product"}
                            </h3>

                            <p>Enter the product information below.</p>
                        </div>

                        <button
                            type="button"
                            className="product-close-btn"
                            onClick={cancelForm}
                        >
                            ✕
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="product-form-grid">

                            <label>
                                Product Name *

                                <input
                                    name="productName"
                                    value={form.productName}
                                    onChange={handleChange}
                                    placeholder="e.g. Vitamin C Serum"
                                    required
                                />
                            </label>

                            <label>
                                Product Code *

                                <input
                                    name="productCode"
                                    value={form.productCode}
                                    onChange={handleChange}
                                    placeholder="e.g. SKIN011"
                                    required
                                />
                            </label>

                            <label>
                                Category *

                                <input
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    placeholder="e.g. Serums"
                                    required
                                />
                            </label>

                            <label>
                                Price (₹) *

                                <input
                                    type="number"
                                    name="price"
                                    min="0"
                                    step="0.01"
                                    value={form.price}
                                    onChange={handleChange}
                                    placeholder="Enter price"
                                    required
                                />
                            </label>

                            <label>
                                Quantity *

                                <input
                                    type="number"
                                    name="quantity"
                                    min="0"
                                    step="1"
                                    value={form.quantity}
                                    onChange={handleChange}
                                    placeholder="Enter stock quantity"
                                    required
                                />
                            </label>

                            <label>
                                Supplier

                                <input
                                    name="supplier"
                                    value={form.supplier}
                                    onChange={handleChange}
                                    placeholder="Enter supplier name"
                                />
                            </label>

                            <label>
                                Expiry Date

                                <input
                                    type="date"
                                    name="expiryDate"
                                    value={form.expiryDate}
                                    onChange={handleChange}
                                />
                            </label>

                        </div>

                        {/* Form Actions */}
                        <div className="product-form-actions">

                            <button
                                type="button"
                                className="product-secondary-btn"
                                onClick={cancelForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="product-primary-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Product"
                                        : "Save Product"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* Product List */}
            <div className="product-list-card">

                <div className="product-list-heading">
                    <div>
                        <h3>All Products</h3>
                        <p>
                            {filteredProducts.length} products found
                        </p>
                    </div>

                    <button
                        className="product-secondary-btn"
                        onClick={fetchProducts}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                {/* Search and Category Filter */}
                <div className="product-filters">

                    <input
                        type="text"
                        placeholder="Search by name, code or supplier..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    <select
                        value={categoryFilter}
                        onChange={event =>
                            setCategoryFilter(event.target.value)
                        }
                    >
                        {categories.map(category => (
                            <option
                                key={category}
                                value={category}
                            >
                                {category === "All"
                                    ? "All Categories"
                                    : category}
                            </option>
                        ))}
                    </select>

                </div>

                {/* Loading and Empty States */}
                {loading ? (
                    <div className="product-empty-state">
                        Loading products...
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="product-empty-state">
                        <span>▤</span>
                        <h3>No products found</h3>
                        <p>
                            Try changing your search or add a new product.
                        </p>
                    </div>
                ) : (

                    /* Products Table */
                    <div className="product-table-wrapper">

                        <table className="product-table">

                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Code</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Supplier</th>
                                    <th>Expiry Date</th>
                                    {isAdmin && <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>

                                {filteredProducts.map(product => (
                                    <tr key={product._id}>

                                        <td className="product-name-cell">
                                            {product.productName}
                                        </td>

                                        <td>
                                            {product.productCode}
                                        </td>

                                        <td>
                                            <span className="product-category-tag">
                                                {product.category}
                                            </span>
                                        </td>

                                        <td>
                                            {formatCurrency(product.price)}
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    Number(product.quantity) <= 10
                                                        ? "stock-tag low"
                                                        : "stock-tag"
                                                }
                                            >
                                                {product.quantity}
                                            </span>
                                        </td>

                                        <td>
                                            {product.supplier || "Not specified"}
                                        </td>

                                        <td>
                                            {product.expiryDate
                                                ? new Date(
                                                    product.expiryDate
                                                ).toLocaleDateString("en-IN")
                                                : "Not set"}
                                        </td>

                                        {isAdmin && (
                                            <td>
                                                <div className="product-action-buttons">

                                                    <button
                                                        className="product-edit-btn"
                                                        onClick={() =>
                                                            openEditForm(product)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="product-delete-btn"
                                                        onClick={() =>
                                                            handleDelete(product)
                                                        }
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

export default Products;
