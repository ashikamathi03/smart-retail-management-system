
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// Import routes
const productRoutes = require("./routes/productRoutes");
const customerRoutes = require("./routes/customerRoutes");
const salesRoutes = require("./routes/salesRoutes");
const billingRoutes = require("./routes/billingRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const restockRoutes = require("./routes/restockRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const expiryRoutes = require("./routes/expiryRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const reportRoutes = require("./routes/reportRoutes");
const aiAssistantRoutes = require("./routes/aiAssistantRoutes");


// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB();

// Default route
app.get("/", (req, res) => {
    res.send("Smart Retail Management System API is running!");
});

// API routes
app.use("/api/customers", customerRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/restocks", restockRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/expiry", expiryRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/ai", aiAssistantRoutes);
app.use("/api/products", productRoutes);

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
