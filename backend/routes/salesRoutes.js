
const express = require("express");
const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    addSale,
    getAllSales,
    getSaleById,
    deleteSale
} = require("../controllers/salesController");

// All sales routes require Admin or Employee login
router.use(protect);
router.use(authorizeRoles("Admin", "Employee"));

// Add new sale
router.post("/", addSale);

// Get all sales
router.get("/", getAllSales);

// Get sale by ID
router.get("/:id", getSaleById);

// Delete sale
router.delete("/:id", deleteSale);

module.exports = router;
