
const express = require("express");

const router = express.Router();

const {
    addInventory,
    getAllInventory,
    getInventoryById,
    updateInventory,
    deleteInventory,
    getLowStockInventory
} = require("../controllers/inventoryController");

// 1. Add inventory
router.post("/", addInventory);

// 2. Get all inventory
router.get("/", getAllInventory);

// 3. Get low stock inventory
router.get("/low-stock", (req, res, next) => {
    console.log("LOW STOCK ROUTE CALLED");
    getLowStockInventory(req, res, next);
});

// 4. Get inventory by ID
router.get("/:id", getInventoryById);

// 5. Update inventory
router.put("/:id", updateInventory);

// 6. Delete inventory
router.delete("/:id", deleteInventory);

module.exports = router;
