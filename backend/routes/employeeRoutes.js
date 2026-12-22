
const express = require("express");
const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    addEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
} = require("../controllers/employeeController");

// Add employee - Admin only
router.post("/", protect, authorizeRoles("Admin"), addEmployee);

// Get all employees - Admin and Employee
router.get("/", protect, authorizeRoles("Admin", "Employee"), getAllEmployees);

// Get employee by ID - Admin and Employee
router.get("/:id", protect, authorizeRoles("Admin", "Employee"), getEmployeeById);

// Update employee - Admin only
router.put("/:id", protect, authorizeRoles("Admin"), updateEmployee);

// Delete employee - Admin only
router.delete("/:id", protect, authorizeRoles("Admin"), deleteEmployee);

module.exports = router;
