
const express = require("express");
const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    addInventory,
    getAllInventory,
    getInventoryById,
    updateInventory,
    deleteInventory,
    getLowStockInventory
} = require("../controllers/inventoryController");

// Add inventory - Admin only
router.post("/", protect, authorizeRoles("Admin"), addInventory);

// Get all inventory - Admin and Employee
router.get("/", protect, authorizeRoles("Admin", "Employee"), getAllInventory);

// Get low stock inventory - Admin and Employee
router.get(
    "/low-stock",
    protect,
    authorizeRoles("Admin", "Employee"),
    (req, res, next) => {
        console.log("LOW STOCK ROUTE CALLED");
        getLowStockInventory(req, res, next);
    }
);

// Get inventory by ID - Admin and Employee
router.get(
    "/:id",
    protect,
    authorizeRoles("Admin", "Employee"),
    getInventoryById
);

// Update inventory - Admin only
router.put("/:id", protect, authorizeRoles("Admin"), updateInventory);

// Delete inventory - Admin only
router.delete("/:id", protect, authorizeRoles("Admin"), deleteInventory);

module.exports = router;
