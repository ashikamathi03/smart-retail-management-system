
const express = require("express");
const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createBill,
    getAllBills,
    getBillById,
    deleteBill
} = require("../controllers/billingController");

// All billing routes require Admin or Employee login
router.use(protect);
router.use(authorizeRoles("Admin", "Employee"));

// Generate a new bill
router.post("/", createBill);

// Get all bills
router.get("/", getAllBills);

// Get bill by ID
router.get("/:id", getBillById);

// Delete bill
router.delete("/:id", deleteBill);

module.exports = router;
