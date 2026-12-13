
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api/reports";

function Reports() {
    const [period, setPeriod] = useState("monthly");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [salesReport, setSalesReport] = useState(null);
    const [bestSelling, setBestSelling] = useState([]);
    const [paymentReport, setPaymentReport] = useState([]);
    const [productPerformance, setProductPerformance] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchReports = useCallback(async () => {
        if (period === "custom" && (!startDate || !endDate)) {
            return;
        }

        if (period === "custom" && startDate > endDate) {
            setError("Start date cannot be after the end date.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("smartRetailToken");

            if (!token) {
                setError("Please log in first. Your authentication token is missing.");
                return;
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                params: {
                    period,
                    ...(period === "custom" && {
                        startDate,
                        endDate
                    })
                }
            };

            const [
                salesResponse,
                bestSellingResponse,
                paymentResponse,
                performanceResponse
            ] = await Promise.all([
                axios.get(`${API_URL}/sales`, config),
                axios.get(`${API_URL}/best-selling-products`, config),
                axios.get(`${API_URL}/payment-methods`, config),
                axios.get(`${API_URL}/product-performance`, config)
            ]);

            setSalesReport(salesResponse.data.report);
            setBestSelling(bestSellingResponse.data.bestSellingProducts || []);
            setPaymentReport(paymentResponse.data.paymentMethodReport || []);
            setProductPerformance(
                performanceResponse.data.productPerformance || []
            );

        } catch (err) {
            console.error("Reports error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load reports. Please check your login and backend server."
            );
        } finally {
            setLoading(false);
        }
    }, [period, startDate, endDate]);

    useEffect(() => {
        if (period !== "custom" || (startDate && endDate)) {
            fetchReports();
        }
    }, [fetchReports, period, startDate, endDate]);

    const formatCurrency = (amount) => {
        return `₹${Number(amount || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        })}`;
    };

    const getPaymentPercentage = (revenue) => {
        const total = paymentReport.reduce(
            (sum, item) => sum + item.totalRevenue,
            0
        );

        if (!total) return 0;

        return (revenue / total) * 100;
    };

    return (
        <div className="reports-page">

            <div className="reports-header">
                <div>
                    <h2>Reports & Analytics</h2>
                    <p>Understand your store's sales and product performance.</p>
                </div>

                <button
                    className="reports-refresh-btn"
                    onClick={fetchReports}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh Reports"}
                </button>
            </div>

            {/* Date Filter */}
            <div className="reports-filter">
                <div className="reports-filter-group">
                    <label>Report Period</label>

                    <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                    >
                        <option value="daily">Today</option>
                        <option value="weekly">Last 7 Days</option>
                        <option value="monthly">This Month</option>
                        <option value="custom">Custom Date Range</option>
                    </select>
                </div>

                {period === "custom" && (
                    <>
                        <div className="reports-filter-group">
                            <label>Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>

                        <div className="reports-filter-group">
                            <label>End Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>

                        <button
                            className="reports-apply-btn"
                            onClick={fetchReports}
                            disabled={!startDate || !endDate || loading}
                        >
                            Apply Dates
                        </button>
                    </>
                )}
            </div>

            {error && (
                <div className="reports-error">
                    {error}
                </div>
            )}

            {loading && (
                <div className="reports-loading">
                    Loading your reports...
                </div>
            )}

            {!loading && !error && salesReport && (
                <>
                    {/* Sales Summary */}
                    <section className="reports-section">
                        <h3>Sales Overview</h3>

                        <div className="reports-summary-grid">
                            <div className="reports-summary-card">
                                <span>Total Orders</span>
                                <h2>{salesReport.totalOrders}</h2>
                                <p>Orders in selected period</p>
                            </div>

                            <div className="reports-summary-card">
                                <span>Total Revenue</span>
                                <h2>{formatCurrency(salesReport.totalRevenue)}</h2>
                                <p>Revenue generated</p>
                            </div>

                            <div className="reports-summary-card">
                                <span>Average Order Value</span>
                                <h2>{formatCurrency(salesReport.averageOrderValue)}</h2>
                                <p>Average revenue per order</p>
                            </div>

                            <div className="reports-summary-card">
                                <span>Products Sold</span>
                                <h2>
                                    {productPerformance.reduce(
                                        (sum, item) => sum + item.quantitySold,
                                        0
                                    )}
                                </h2>
                                <p>Total units sold</p>
                            </div>
                        </div>
                    </section>

                    {/* Best Selling Products */}
                    <section className="reports-section">
                        <h3>Best-Selling Products</h3>

                        <div className="reports-table-wrapper">
                            <table className="reports-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Product Code</th>
                                        <th>Quantity Sold</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {bestSelling.length > 0 ? (
                                        bestSelling.map((product) => (
                                            <tr key={product._id}>
                                                <td>{product.productName || "Product unavailable"}</td>
                                                <td>{product.productCode || "-"}</td>
                                                <td>{product.totalQuantitySold}</td>
                                                <td>{formatCurrency(product.totalRevenue)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="reports-empty">
                                                No product sales found for this period.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Payment Method Report */}
                    <section className="reports-section">
                        <h3>Payment Method Analysis</h3>

                        <div className="reports-payment-grid">
                            {paymentReport.length > 0 ? (
                                paymentReport.map((payment) => (
                                    <div
                                        className="reports-payment-card"
                                        key={payment._id}
                                    >
                                        <h4>{payment._id}</h4>

                                        <h2>{formatCurrency(payment.totalRevenue)}</h2>

                                        <p>
                                            {payment.totalTransactions} transactions
                                        </p>

                                        <div className="reports-progress">
                                            <div
                                                className="reports-progress-fill"
                                                style={{
                                                    width: `${getPaymentPercentage(payment.totalRevenue)}%`
                                                }}
                                            />
                                        </div>

                                        <small>
                                            {getPaymentPercentage(
                                                payment.totalRevenue
                                            ).toFixed(1)}% of revenue
                                        </small>
                                    </div>
                                ))
                            ) : (
                                <p className="reports-empty">
                                    No payment records found.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Product Performance */}
                    <section className="reports-section">
                        <h3>Product Sales Performance</h3>

                        <div className="reports-table-wrapper">
                            <table className="reports-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Product Code</th>
                                        <th>Quantity Sold</th>
                                        <th>Number of Sales</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {productPerformance.length > 0 ? (
                                        productPerformance.map((product, index) => (
                                            <tr key={product._id || index}>
                                                <td>{product.productName || "Product unavailable"}</td>
                                                <td>{product.productCode || "-"}</td>
                                                <td>{product.quantitySold}</td>
                                                <td>{product.numberOfSales}</td>
                                                <td>{formatCurrency(product.revenue)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="reports-empty">
                                                No product performance data available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Recent Sales */}
                    <section className="reports-section">
                        <h3>Sales Transactions</h3>

                        <div className="reports-table-wrapper">
                            <table className="reports-table">
                                <thead>
                                    <tr>
                                        <th>Invoice Number</th>
                                        <th>Customer</th>
                                        <th>Payment Method</th>
                                        <th>Sale Date</th>
                                        <th>Total Amount</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {salesReport.sales?.length > 0 ? (
                                        salesReport.sales.map((sale) => (
                                            <tr key={sale._id}>
                                                <td>{sale.invoiceNumber}</td>
                                                <td>
                                                    {sale.customer?.customerName || "Unknown"}
                                                </td>
                                                <td>{sale.paymentMethod}</td>
                                                <td>
                                                    {new Date(sale.saleDate).toLocaleDateString("en-IN")}
                                                </td>
                                                <td>{formatCurrency(sale.totalAmount)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="reports-empty">
                                                No sales transactions found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

export default Reports;
