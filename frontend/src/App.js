
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

import Products from "./Products";
import Customers from "./Customers";
import SalesBilling from "./SalesBilling";
import Inventory from "./Inventory";
import Reports from "./Reports";

const API_URL = "http://localhost:5000/api";

function App() {
    const [activePage, setActivePage] = useState("Dashboard");

    const [token, setToken] = useState(
        localStorage.getItem("smartRetailToken") || ""
    );

    const [insights, setInsights] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);

    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);

    const [loadingInsights, setLoadingInsights] = useState(false);
    const [loadingChat, setLoadingChat] = useState(false);

    const [error, setError] = useState("");

    // Save authentication token
    const saveToken = () => {
        if (!token.trim()) {
            setError("Please enter your login token.");
            return;
        }

        localStorage.setItem("smartRetailToken", token.trim());
        setToken(token.trim());
        setError("Token saved successfully.");
    };

    // Authentication headers
    const getHeaders = () => ({
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
    });

    // Load AI insights and Dashboard data
    const fetchInsights = async () => {
        if (!token.trim()) {
            setError("Please enter and save your login token first.");
            return;
        }

        setLoadingInsights(true);
        setError("");

        try {
            const [aiResponse, dashboardResponse] = await Promise.all([
                axios.get(
                    `${API_URL}/ai/insights`,
                    { headers: getHeaders() }
                ),

                axios.get(
                    `${API_URL}/dashboard`,
                    { headers: getHeaders() }
                )
            ]);

            setInsights(aiResponse.data.insights);
            setDashboardData(dashboardResponse.data.dashboard);

            setError("");

        } catch (err) {
            console.error("Dashboard loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data. Please check your authentication."
            );
        } finally {
            setLoadingInsights(false);
        }
    };

    // Send question to Gemini AI
    const sendQuestion = async (selectedQuestion) => {
        const currentQuestion = (selectedQuestion || question).trim();

        if (!currentQuestion) return;

        if (!token.trim()) {
            setError("Please save your login token first.");
            return;
        }

        setMessages(previous => [
            ...previous,
            { type: "user", text: currentQuestion }
        ]);

        setQuestion("");
        setLoadingChat(true);
        setError("");

        try {
            const response = await axios.post(
                `${API_URL}/ai/chat`,
                { question: currentQuestion },
                { headers: getHeaders() }
            );

            setMessages(previous => [
                ...previous,
                {
                    type: "ai",
                    text: response.data.answer
                }
            ]);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to get an AI response."
            );
        } finally {
            setLoadingChat(false);
        }
    };

    // Currency formatting
    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount || 0);

    // Sidebar menu
    const menuItems = [
        { name: "Dashboard", icon: "▦" },
        { name: "AI Assistant", icon: "✧" },
        { name: "Products", icon: "▤" },
        { name: "Customers", icon: "♙" },
        { name: "Sales & Billing", icon: "▣" },
        { name: "Inventory", icon: "▥" },
        { name: "Reports", icon: "◷" }
    ];

    // AI suggested questions
    const suggestions = [
        "Which products should I restock first?",
        "Give me a summary of my shop's performance.",
        "Which products are selling slowly?",
        "How can I improve my shop's sales?"
    ];

    // Dashboard render function
    const renderDashboard = () => (
        <>
            <section className="welcome-section">
                <div>
                    <span className="eyebrow">
                        SMART BUSINESS INTELLIGENCE
                    </span>

                    <h2>Welcome to SmartRetail!</h2>

                    <p>
                        Manage your skincare retail business,
                        monitor performance and make informed decisions.
                    </p>
                </div>

                <div className="welcome-icon">✦</div>
            </section>

            <section className="section-heading">
                <h2>Business Overview</h2>
                <p>Your latest retail performance</p>
            </section>

            <section className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon purple">▣</div>
                    <p>Total Products</p>
                    <h2>
                        {insights?.summary?.totalProducts ?? "--"}
                    </h2>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">₹</div>
                    <p>Today's Revenue</p>
                    <h2>
                        {insights
                            ? formatCurrency(insights.summary.todayRevenue)
                            : "--"}
                    </h2>
                </div>

                <div className="stat-card">
                    <div className="stat-icon blue">▤</div>
                    <p>Monthly Revenue</p>
                    <h2>
                        {insights
                            ? formatCurrency(insights.summary.monthlyRevenue)
                            : "--"}
                    </h2>
                </div>

                <div className="stat-card">
                    <div className="stat-icon orange">!</div>
                    <p>Low Stock Products</p>
                    <h2>
                        {insights
                            ? insights.lowStockProducts.length
                            : "--"}
                    </h2>
                </div>
            </section>

            <section className="stats-grid dashboard-extra-stats">
                <div className="stat-card">
                    <p>Total Customers</p>
                    <h2>{dashboardData?.totalCustomers ?? "--"}</h2>
                </div>

                <div className="stat-card">
                    <p>Total Employees</p>
                    <h2>{dashboardData?.totalEmployees ?? "--"}</h2>
                </div>

                <div className="stat-card">
                    <p>Total Suppliers</p>
                    <h2>{dashboardData?.totalSuppliers ?? "--"}</h2>
                </div>

                <div className="stat-card">
                    <p>Total Sales</p>
                    <h2>{dashboardData?.totalSales ?? "--"}</h2>
                </div>
            </section>

            <section className="insight-grid">
                <div className="insight-card">
                    <div className="card-heading">
                        <h3>Slow-Moving Products</h3>
                        <span>↘</span>
                    </div>

                    <h2>
                        {insights?.slowMovingProducts?.length ?? "--"}
                    </h2>

                    <p>Products with low recent sales</p>

                    {insights?.slowMovingProducts?.slice(0, 5).map(product => (
                        <div className="product-row" key={product.productId}>
                            <span>{product.productName}</span>

                            <strong>
                                {product.quantitySoldLast30Days} sold
                            </strong>
                        </div>
                    ))}
                </div>

                <div className="insight-card">
                    <div className="card-heading">
                        <h3>Restocking Suggestions</h3>
                        <span>↗</span>
                    </div>

                    <h2>
                        {insights?.restockingSuggestions?.length ?? "--"}
                    </h2>

                    <p>Products recommended for restocking</p>

                    {insights?.restockingSuggestions?.length > 0
                        ? insights.restockingSuggestions.slice(0, 5).map(product => (
                            <div className="product-row" key={product.productId}>
                                <span>{product.productName}</span>

                                <strong>
                                    +{product.suggestedRestockQuantity}
                                </strong>
                            </div>
                        ))
                        : insights && (
                            <div className="empty-message">
                                No restocking suggestions right now.
                            </div>
                        )}
                </div>

                <div className="insight-card">
                    <div className="card-heading">
                        <h3>Expiry Alerts</h3>
                        <span>◷</span>
                    </div>

                    <h2>
                        {insights?.expiringProducts?.length ?? "--"}
                    </h2>

                    <p>Products expiring within 30 days</p>

                    {insights?.expiringProducts?.map(product => (
                        <div className="product-row" key={product._id}>
                            <span>{product.productName}</span>

                            <strong>
                                {new Date(product.expiryDate).toLocaleDateString("en-IN")}
                            </strong>
                        </div>
                    ))}
                </div>
            </section>

            <section className="dashboard-data-section">
                <div className="dashboard-section-heading">
                    <h3>Recent Sales</h3>
                    <span>Latest 5 transactions</span>
                </div>

                <div className="dashboard-table-wrapper">
                    <table className="dashboard-table">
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
                            {dashboardData?.recentSales?.length > 0 ? (
                                dashboardData.recentSales.map(sale => (
                                    <tr key={sale._id}>
                                        <td>{sale.invoiceNumber}</td>

                                        <td>
                                            {sale.customer?.customerName || "Unknown"}
                                        </td>

                                        <td>{sale.paymentMethod}</td>

                                        <td>
                                            {new Date(sale.saleDate).toLocaleDateString("en-IN")}
                                        </td>

                                        <td>
                                            {formatCurrency(sale.totalAmount)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="dashboard-empty">
                                        No recent sales available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="dashboard-data-section">
                <div className="dashboard-section-heading">
                    <h3>Monthly Sales Summary</h3>
                    <span>Sales performance by month</span>
                </div>

                <div className="dashboard-table-wrapper">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Month</th>
                                <th>Year</th>
                                <th>Total Orders</th>
                                <th>Total Revenue</th>
                            </tr>
                        </thead>

                        <tbody>
                            {dashboardData?.monthlySales?.length > 0 ? (
                                dashboardData.monthlySales.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            {new Date(
                                                item._id.year,
                                                item._id.month - 1
                                            ).toLocaleString("en-IN", {
                                                month: "long"
                                            })}
                                        </td>

                                        <td>{item._id.year}</td>
                                        <td>{item.totalSales}</td>

                                        <td>
                                            {formatCurrency(item.totalRevenue)}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="dashboard-empty">
                                        No monthly sales data available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );

    // AI Assistant render function
    const renderAIAssistant = () => (
        <section className="chat-section">

            <div className="chat-header">
                <div className="chat-avatar">✦</div>

                <div>
                    <h2>AI Retail Decision Assistant</h2>
                    <p>Powered by Google Gemini</p>
                </div>
            </div>

            <div className="suggestion-area">
                <p>Try asking:</p>

                <div className="suggestion-list">
                    {suggestions.map((item, index) => (
                        <button
                            key={index}
                            onClick={() => sendQuestion(item)}
                            disabled={loadingChat}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </div>

            <div className="chat-messages">
                {messages.length === 0 && (
                    <div className="chat-empty">
                        <div>✧</div>

                        <h3>Your AI assistant is ready!</h3>

                        <p>
                            Ask questions about your products,
                            sales and inventory.
                        </p>
                    </div>
                )}

                {messages.map((message, index) => (
                    <div key={index} className={`message ${message.type}`}>
                        <div className="message-label">
                            {message.type === "ai" ? "AI Assistant" : "You"}
                        </div>

                        <div className="message-content">
                            {message.text}
                        </div>
                    </div>
                ))}

                {loadingChat && (
                    <div className="typing-indicator">
                        Gemini is thinking...
                    </div>
                )}
            </div>

            <form
                className="chat-input-area"
                onSubmit={event => {
                    event.preventDefault();
                    sendQuestion();
                }}
            >
                <input
                    type="text"
                    placeholder="Ask something about your retail business..."
                    value={question}
                    onChange={event => setQuestion(event.target.value)}
                    disabled={loadingChat}
                />

                <button
                    type="submit"
                    disabled={loadingChat || !question.trim()}
                >
                    Send ➤
                </button>
            </form>

            <p className="chat-note">
                AI recommendations are suggestions only.
                Inventory changes require manual approval.
            </p>

        </section>
    );

    // Page Navigation
    const renderPage = () => {
        switch (activePage) {
            case "Dashboard":
                return renderDashboard();

            case "AI Assistant":
                return renderAIAssistant();

            case "Products":
                return <Products />;

            case "Customers":
                return <Customers />;

            case "Sales & Billing":
                return <SalesBilling />;

            case "Inventory":
                return <Inventory />;

            case "Reports":
                return <Reports />;

            default:
                return renderDashboard();
        }
    };

    return (
        <div className="app-container">

            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">S</div>

                    <div>
                        <h2>SmartRetail</h2>
                        <span>Management System</span>
                    </div>
                </div>

                <nav>
                    {menuItems.map(item => (
                        <button
                            key={item.name}
                            className={`nav-item ${activePage === item.name ? "active" : ""}`}
                            onClick={() => {
                                setActivePage(item.name);
                                setError("");
                            }}
                        >
                            <span>{item.icon}</span>
                            {item.name}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="online-dot"></div>
                    Backend API
                    <span>Connected when loaded</span>
                </div>
            </aside>

            <main className="main-content">

                <header className="topbar">
                    <div>
                        <h1>{activePage}</h1>
                        <p>SmartRetail Management System</p>
                    </div>

                    <div className="topbar-right">
                        <span className="ai-status">✦ Gemini AI</span>
                    </div>
                </header>

                <section className="token-section">
                    <div>
                        <h3>Backend Authentication</h3>
                        <p>
                            Enter your login token to access your shop data.
                        </p>
                    </div>

                    <div className="token-input-area">
                        <input
                            type="password"
                            placeholder="Paste your Bearer token"
                            value={token}
                            onChange={event => setToken(event.target.value)}
                        />

                        <button onClick={saveToken}>
                            Save Token
                        </button>

                        <button
                            className="refresh-button"
                            onClick={fetchInsights}
                            disabled={loadingInsights}
                        >
                            {loadingInsights ? "Loading..." : "Load Insights"}
                        </button>
                    </div>
                </section>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {renderPage()}

                <footer>
                    SmartRetail Management System © 2026
                </footer>

            </main>
        </div>
    );
}

export default App;
