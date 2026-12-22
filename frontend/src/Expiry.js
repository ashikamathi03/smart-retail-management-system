
import React, { useCallback, useEffect, useState } from "react";
import api from "./api";

function Expiry() {
    const [products, setProducts] = useState([]);
    const [expiredProducts, setExpiredProducts] = useState([]);
    const [expiringSoonProducts, setExpiringSoonProducts] = useState([]);

    const [days, setDays] = useState(30);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchExpiryData = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [reportResponse, expiredResponse, soonResponse] =
                await Promise.all([
                    api.get("/expiry/report"),
                    api.get("/expiry/expired"),
                    api.get("/expiry/expiring-soon", {
                        params: { days }
                    })
                ]);

            setProducts(reportResponse.data.products || []);
            setExpiredProducts(expiredResponse.data.products || []);
            setExpiringSoonProducts(soonResponse.data.products || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load expiry information. Please check the backend server."
            );
        } finally {
            setLoading(false);
        }
    }, [days]);

    useEffect(() => {
        fetchExpiryData();
    }, [fetchExpiryData]);

    const getExpiryStatus = (expiryDate) => {
        if (!expiryDate) return "No Expiry Date";

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const expiry = new Date(expiryDate);
        expiry.setHours(0, 0, 0, 0);

        if (expiry < today) return "Expired";

        const futureDate = new Date(today);
        futureDate.setDate(futureDate.getDate() + Number(days));

        if (expiry <= futureDate) return "Expiring Soon";

        return "Safe";
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatPrice = (price) => {
        return Number(price || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });
    };

    const filteredProducts = products.filter((product) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            product.productName?.toLowerCase().includes(searchText) ||
            product.productCode?.toLowerCase().includes(searchText) ||
            product.category?.toLowerCase().includes(searchText) ||
            product.supplier?.toLowerCase().includes(searchText);

        const status = getExpiryStatus(product.expiryDate);

        const matchesStatus =
            statusFilter === "All" || status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusClass = (status) => {
        if (status === "Expired") return "expiry-status expired";
        if (status === "Expiring Soon") return "expiry-status soon";
        if (status === "Safe") return "expiry-status safe";

        return "expiry-status no-date";
    };

    return (
        <div className="customers-page expiry-page">

            <div className="customers-heading">
                <div>
                    <p className="eyebrow">INVENTORY CONTROL</p>
                    <h1>Expiry Management</h1>
                    <p>Monitor expired and upcoming product expiry dates.</p>
                </div>

                <button
                    className="customer-primary-btn"
                    onClick={fetchExpiryData}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "↻ Refresh"}
                </button>
            </div>

            {error && (
                <div className="customer-alert error">
                    {error}
                </div>
            )}

            <div className="customer-summary-grid">
                <div className="customer-summary-card">
                    <h3>Total With Expiry Dates</h3>
                    <h2>{products.length}</h2>
                    <p>Products with expiry information</p>
                </div>

                <div className="customer-summary-card">
                    <h3>Expired Products</h3>
                    <h2>{expiredProducts.length}</h2>
                    <p>Products past their expiry date</p>
                </div>

                <div className="customer-summary-card">
                    <h3>Expiring Soon</h3>
                    <h2>{expiringSoonProducts.length}</h2>
                    <p>Within the selected warning period</p>
                </div>

                <div className="customer-summary-card">
                    <h3>Safe Products</h3>
                    <h2>
                        {Math.max(
                            0,
                            products.length -
                            expiredProducts.length -
                            expiringSoonProducts.length
                        )}
                    </h2>
                    <p>Products outside the warning period</p>
                </div>
            </div>

            <div className="customer-list-card">

                <div className="customer-list-heading">
                    <div>
                        <h2>Product Expiry Report</h2>
                        <p>View and filter product expiry information.</p>
                    </div>

                    <div className="expiry-warning-select">
                        <label>Warning Period</label>
                        <select
                            value={days}
                            onChange={(e) => setDays(Number(e.target.value))}
                        >
                            <option value={7}>Next 7 days</option>
                            <option value={15}>Next 15 days</option>
                            <option value={30}>Next 30 days</option>
                            <option value={60}>Next 60 days</option>
                            <option value={90}>Next 90 days</option>
                        </select>
                    </div>
                </div>

                <div className="customer-filters expiry-filters">
                    <input
                        type="text"
                        placeholder="Search by product name, code, category or supplier..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="Expired">Expired</option>
                        <option value="Expiring Soon">Expiring Soon</option>
                        <option value="Safe">Safe</option>
                    </select>
                </div>

                {loading ? (
                    <div className="customer-empty-state">
                        Loading expiry information...
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="customer-empty-state">
                        No products found for the selected filters.
                    </div>
                ) : (
                    <div className="customer-table-wrapper">
                        <table className="customer-table expiry-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Product Code</th>
                                    <th>Category</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                    <th>Supplier</th>
                                    <th>Expiry Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product) => {
                                    const status = getExpiryStatus(
                                        product.expiryDate
                                    );

                                    return (
                                        <tr key={product._id}>
                                            <td className="customer-name-cell">
                                                {product.productName}
                                            </td>

                                            <td>{product.productCode}</td>
                                            <td>{product.category}</td>
                                            <td>{product.quantity}</td>
                                            <td>{formatPrice(product.price)}</td>
                                            <td>{product.supplier || "Not specified"}</td>
                                            <td>{formatDate(product.expiryDate)}</td>

                                            <td>
                                                <span className={getStatusClass(status)}>
                                                    {status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="expiry-report-footer">
                    Showing {filteredProducts.length} of {products.length} products
                </div>
            </div>
        </div>
    );
}

export default Expiry;
