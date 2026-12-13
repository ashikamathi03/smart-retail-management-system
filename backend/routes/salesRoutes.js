
const express = require("express");

const router = express.Router();

const {
    addSale,
    getAllSales,
    getSaleById,
    deleteSale
} = require("../controllers/salesController");

// Add new sale
router.post("/", addSale);

// Get all sales
router.get("/", getAllSales);

// Get sale by ID
router.get("/:id", getSaleById);

// Delete sale
router.delete("/:id", deleteSale);

module.exports = router;
