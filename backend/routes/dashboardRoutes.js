
const express = require("express");
const router = express.Router();

const {
    getDashboardData
} = require("../controllers/dashboardController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Get dashboard data
router.get(
    "/",
    protect,
    authorizeRoles("Admin", "Employee"),
    getDashboardData
);

module.exports = router;
