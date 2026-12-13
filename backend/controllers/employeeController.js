
const Employee = require("../models/Employee");

// 1. ADD EMPLOYEE
const addEmployee = async (req, res) => {
    try {
        const {
            employeeName,
            email,
            phone,
            address,
            designation,
            department,
            salary,
            joiningDate,
            role,
            status
        } = req.body;

        const existingEmployee = await Employee.findOne({ email });

        if (existingEmployee) {
            return res.status(400).json({
                message: "Employee with this email already exists"
            });
        }

        const employee = new Employee({
            employeeName,
            email,
            phone,
            address,
            designation,
            department,
            salary,
            joiningDate,
            role,
            status
        });

        await employee.save();

        res.status(201).json({
            message: "Employee added successfully",
            employee
        });

    } catch (error) {
        res.status(500).json({
            message: "Error adding employee",
            error: error.message
        });
    }
};

// 2. GET ALL EMPLOYEES
const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: employees.length,
            employees
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. GET EMPLOYEE BY ID
const getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json(employee);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. UPDATE EMPLOYEE
const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        const {
            employeeName,
            email,
            phone,
            address,
            designation,
            department,
            salary,
            joiningDate,
            role,
            status
        } = req.body;

        if (email && email.toLowerCase() !== employee.email) {
            const existingEmployee = await Employee.findOne({
                email: email.toLowerCase(),
                _id: { $ne: employee._id }
            });

            if (existingEmployee) {
                return res.status(400).json({
                    message: "Email already belongs to another employee"
                });
            }
        }

        if (employeeName !== undefined)
            employee.employeeName = employeeName;

        if (email !== undefined)
            employee.email = email;

        if (phone !== undefined)
            employee.phone = phone;

        if (address !== undefined)
            employee.address = address;

        if (designation !== undefined)
            employee.designation = designation;

        if (department !== undefined)
            employee.department = department;

        if (salary !== undefined)
            employee.salary = salary;

        if (joiningDate !== undefined)
            employee.joiningDate = joiningDate;

        if (role !== undefined)
            employee.role = role;

        if (status !== undefined)
            employee.status = status;

        await employee.save();

        res.status(200).json({
            message: "Employee updated successfully",
            employee
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating employee",
            error: error.message
        });
    }
};

// 5. DELETE EMPLOYEE
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(
            req.params.id
        );

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    addEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
};
