
const Customer = require("../models/Customer");

// 1. Add Customer
const addCustomer = async (req, res) => {
    try {
        const customer = new Customer(req.body);
        await customer.save();

        res.status(201).json({
            message: "Customer added successfully!",
            customer
        });
    } catch (error) {
        res.status(500).json({
            message: "Error adding customer",
            error: error.message
        });
    }
};

// 2. Get All Customers
const getAllCustomers = async (req, res) => {
    try {
        const customers = await Customer.find();

        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching customers",
            error: error.message
        });
    }
};

// 3. Get Customer By ID
const getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json(customer);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching customer",
            error: error.message
        });
    }
};

// 4. Update Customer
const updateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer updated successfully!",
            customer
        });
    } catch (error) {
        res.status(500).json({
            message: "Error updating customer",
            error: error.message
        });
    }
};

// 5. Delete Customer
const deleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer deleted successfully!"
        });
    } catch (error) {
        res.status(500).json({
            message: "Error deleting customer",
            error: error.message
        });
    }
};

module.exports = {
    addCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer
};
