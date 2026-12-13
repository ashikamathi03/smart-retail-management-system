
const Product = require("../models/product");
const Customer = require("../models/Customer");
const Employee = require("../models/Employee");
const Supplier = require("../models/Supplier");
const Sales = require("../models/Sales");
const Inventory = require("../models/Inventory");

const getDashboardData = async (req, res) => {
    try {
        // Basic totals
        const totalProducts = await Product.countDocuments();
        const totalCustomers = await Customer.countDocuments();
        const totalEmployees = await Employee.countDocuments();
        const totalSuppliers = await Supplier.countDocuments();
        const totalSales = await Sales.countDocuments();

        // Total revenue
        const revenueResult = await Sales.aggregate([
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalAmount" }
                }
            }
        ]);

        const totalRevenue =
            revenueResult.length > 0
                ? revenueResult[0].totalRevenue
                : 0;

        // Low stock products
        const lowStockProducts = await Inventory.find({
            $expr: {
                $lte: ["$currentStock", "$minimumStock"]
            }
        }).populate("product", "productName productCode quantity");

        // Products expiring within the next 30 days
        const today = new Date();
        const next30Days = new Date();
        next30Days.setDate(today.getDate() + 30);

        const expiringProducts = await Product.find({
            expiryDate: {
                $gte: today,
                $lte: next30Days
            }
        }).select("productName productCode expiryDate quantity");

        // Recent sales
        const recentSales = await Sales.find()
            .populate("customer", "customerName email")
            .sort({ saleDate: -1 })
            .limit(5);

        // Monthly sales summary
        const monthlySales = await Sales.aggregate([
            {
                $group: {
                    _id: {
                        year: { $year: "$saleDate" },
                        month: { $month: "$saleDate" }
                    },
                    totalSales: { $sum: 1 },
                    totalRevenue: { $sum: "$totalAmount" }
                }
            },
            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1
                }
            }
        ]);

        res.status(200).json({
            success: true,
            dashboard: {
                totalProducts,
                totalCustomers,
                totalEmployees,
                totalSuppliers,
                totalSales,
                totalRevenue,
                lowStockCount: lowStockProducts.length,
                lowStockProducts,
                expiringProductsCount: expiringProducts.length,
                expiringProducts,
                recentSales,
                monthlySales
            }
        });

    } catch (error) {
        console.error("Dashboard Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard data",
            error: error.message
        });
    }
};

module.exports = { getDashboardData };
