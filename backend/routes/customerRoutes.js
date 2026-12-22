
const express = require("express");
const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    addCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer
} = require("../controllers/customerController");

// All customer routes require Admin or Employee login
router.use(protect);
router.use(authorizeRoles("Admin", "Employee"));

// Add customer
router.post("/", addCustomer);

// Get all customers
router.get("/", getAllCustomers);

// Get customer by ID
router.get("/:id", getCustomerById);

// Update customer
router.put("/:id", updateCustomer);

// Delete customer
router.delete("/:id", deleteCustomer);

module.exports = router;
