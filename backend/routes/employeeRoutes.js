
const express = require("express");

const router = express.Router();

const {
    addEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
} = require("../controllers/employeeController");

// 1. Add employee
router.post("/", addEmployee);

// 2. Get all employees
router.get("/", getAllEmployees);

// 3. Get employee by ID
router.get("/:id", getEmployeeById);

// 4. Update employee
router.put("/:id", updateEmployee);

// 5. Delete employee
router.delete("/:id", deleteEmployee);

module.exports = router;
