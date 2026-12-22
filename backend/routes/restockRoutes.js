
const express = require("express");
const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    addRestock,
    getAllRestocks,
    getRestockById
} = require("../controllers/restockController");

// Add restock - Admin only
router.post("/", protect, authorizeRoles("Admin"), addRestock);

// Get all restock records - Admin and Employee
router.get("/", protect, authorizeRoles("Admin", "Employee"), getAllRestocks);

// Get restock by ID - Admin and Employee
router.get("/:id", protect, authorizeRoles("Admin", "Employee"), getRestockById);

module.exports = router;
