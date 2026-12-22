
const express = require("express");
const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    addSupplier,
    getAllSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier
} = require("../controllers/supplierController");

// Add supplier - Admin only
router.post("/", protect, authorizeRoles("Admin"), addSupplier);

// Get all suppliers - Admin and Employee
router.get("/", protect, authorizeRoles("Admin", "Employee"), getAllSuppliers);

// Get supplier by ID - Admin and Employee
router.get("/:id", protect, authorizeRoles("Admin", "Employee"), getSupplierById);

// Update supplier - Admin only
router.put("/:id", protect, authorizeRoles("Admin"), updateSupplier);

// Delete supplier - Admin only
router.delete("/:id", protect, authorizeRoles("Admin"), deleteSupplier);

module.exports = router;
