
const Sales = require("../models/Sales");

const getDateRange = (period, startDate, endDate) => {
    const now = new Date();
    let start;
    let end;

    if (period === "daily") {
        start = new Date(now);
        start.setHours(0, 0, 0, 0);

        end = new Date(start);
        end.setDate(end.getDate() + 1);

    } else if (period === "weekly") {
        start = new Date(now);
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - 6);

        end = new Date(now);
        end.setHours(23, 59, 59, 999);

    } else if (period === "monthly") {
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    } else if (period === "custom") {
        if (!startDate || !endDate) {
            throw new Error("Please provide both startDate and endDate.");
        }

        start = new Date(`${startDate}T00:00:00`);
        end = new Date(`${endDate}T00:00:00`);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            startDate > endDate
        ) {
            throw new Error("Please provide valid date values.");
        }

        end.setDate(end.getDate() + 1);

    } else {
        throw new Error(
            "Invalid period. Use daily, weekly, monthly or custom."
        );
    }

    return { $gte: start, $lt: end };
};

// Common date filter
const getSalesFilter = (req) => {
    const period = req.query.period || "monthly";

    return {
        saleDate: getDateRange(
            period,
            req.query.startDate,
            req.query.endDate
        )
    };
};

// Complete sales report
const getSalesReport = async (req, res) => {
    try {
        const filter = getSalesFilter(req);

        const sales = await Sales.find(filter)
            .populate("customer", "customerName email")
            .sort({ saleDate: -1 });

        const summary = await Sales.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalOrders: { $sum: 1 },
                    totalRevenue: { $sum: "$totalAmount" },
                    averageOrderValue: { $avg: "$totalAmount" }
                }
            }
        ]);

        const result = summary[0] || {
            totalOrders: 0,
            totalRevenue: 0,
            averageOrderValue: 0
        };

        res.status(200).json({
            success: true,
            report: {
                period: req.query.period || "monthly",
                totalOrders: result.totalOrders,
                totalRevenue: result.totalRevenue,
                averageOrderValue: Number(
                    result.averageOrderValue.toFixed(2)
                ),
                sales
            }
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Best-selling products
const getBestSellingProducts = async (req, res) => {
    try {
        const filter = getSalesFilter(req);

        const products = await Sales.aggregate([
            { $match: filter },
            { $unwind: "$products" },
            {
                $group: {
                    _id: "$products.product",
                    totalQuantitySold: {
                        $sum: "$products.quantity"
                    },
                    totalRevenue: {
                        $sum: "$products.subtotal"
                    }
                }
            },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "productDetails"
                }
            },
            {
                $unwind: {
                    path: "$productDetails",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    _id: 1,
                    productName: "$productDetails.productName",
                    productCode: "$productDetails.productCode",
                    totalQuantitySold: 1,
                    totalRevenue: 1
                }
            },
            { $sort: { totalQuantitySold: -1 } }
        ]);

        res.status(200).json({
            success: true,
            count: products.length,
            bestSellingProducts: products
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Payment method analysis
const getPaymentMethodReport = async (req, res) => {
    try {
        const filter = getSalesFilter(req);

        const paymentReport = await Sales.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: "$paymentMethod",
                    totalTransactions: { $sum: 1 },
                    totalRevenue: { $sum: "$totalAmount" }
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);

        res.status(200).json({
            success: true,
            paymentMethodReport: paymentReport
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Product sales performance
const getProductPerformance = async (req, res) => {
    try {
        const filter = getSalesFilter(req);

        const performance = await Sales.aggregate([
            { $match: filter },
            { $unwind: "$products" },
            {
                $group: {
                    _id: "$products.product",
                    quantitySold: {
                        $sum: "$products.quantity"
                    },
                    revenue: {
                        $sum: "$products.subtotal"
                    },
                    numberOfSales: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "productDetails"
                }
            },
            {
                $unwind: {
                    path: "$productDetails",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    productName: "$productDetails.productName",
                    productCode: "$productDetails.productCode",
                    quantitySold: 1,
                    revenue: 1,
                    numberOfSales: 1
                }
            },
            { $sort: { revenue: -1 } }
        ]);

        res.status(200).json({
            success: true,
            count: performance.length,
            productPerformance: performance
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getSalesReport,
    getBestSellingProducts,
    getPaymentMethodReport,
    getProductPerformance
};
