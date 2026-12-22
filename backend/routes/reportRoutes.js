
const express = require("express");
const router = express.Router();

const {
    getSalesReport,
    getBestSellingProducts,
    getPaymentMethodReport,
    getProductPerformance
} = require("../controllers/reportController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All report routes require login
router.use(protect);
router.use(authorizeRoles("Admin", "Employee"));

// Test route
router.get("/test", (req, res) => {
    res.send("Reports route is working!");
});

// Sales reports
router.get("/sales", getSalesReport);

// Best-selling products
router.get("/best-selling-products", getBestSellingProducts);

// Payment method analysis
router.get("/payment-methods", getPaymentMethodReport);

// Product sales performance
router.get("/product-performance", getProductPerformance);

module.exports = router;
