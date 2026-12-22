
const express = require("express");
const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    addProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

// Add product - Admin only
router.post("/", protect, authorizeRoles("Admin"), addProduct);

// Get all products - Admin and Employee
router.get("/", protect, authorizeRoles("Admin", "Employee"), getAllProducts);

// Get product by ID - Admin and Employee
router.get("/:id", protect, authorizeRoles("Admin", "Employee"), getProductById);

// Update product - Admin only
router.put("/:id", protect, authorizeRoles("Admin"), updateProduct);

// Delete product - Admin only
router.delete("/:id", protect, authorizeRoles("Admin"), deleteProduct);

module.exports = router;
