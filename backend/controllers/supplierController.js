
const Supplier = require("../models/Supplier");

// 1. ADD SUPPLIER
const addSupplier = async (req, res) => {
    try {
        const {
            supplierName,
            email,
            phone,
            address,
            companyName,
            status
        } = req.body;

        const existingSupplier = await Supplier.findOne({ email });

        if (existingSupplier) {
            return res.status(400).json({
                message: "Supplier with this email already exists"
            });
        }

        const supplier = new Supplier({
            supplierName,
            email,
            phone,
            address,
            companyName,
            status
        });

        await supplier.save();

        res.status(201).json({
            message: "Supplier added successfully",
            supplier
        });

    } catch (error) {
        res.status(500).json({
            message: "Error adding supplier",
            error: error.message
        });
    }
};

// 2. GET ALL SUPPLIERS
const getAllSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: suppliers.length,
            suppliers
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. GET SUPPLIER BY ID
const getSupplierById = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.status(200).json(supplier);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. UPDATE SUPPLIER
const updateSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        const {
            supplierName,
            email,
            phone,
            address,
            companyName,
            status
        } = req.body;

        // Check duplicate email
        if (email && email.toLowerCase() !== supplier.email) {
            const existingSupplier = await Supplier.findOne({
                email: email.toLowerCase(),
                _id: { $ne: supplier._id }
            });

            if (existingSupplier) {
                return res.status(400).json({
                    message: "Email already belongs to another supplier"
                });
            }
        }

        if (supplierName !== undefined)
            supplier.supplierName = supplierName;

        if (email !== undefined)
            supplier.email = email;

        if (phone !== undefined)
            supplier.phone = phone;

        if (address !== undefined)
            supplier.address = address;

        if (companyName !== undefined)
            supplier.companyName = companyName;

        if (status !== undefined)
            supplier.status = status;

        await supplier.save();

        res.status(200).json({
            message: "Supplier updated successfully",
            supplier
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating supplier",
            error: error.message
        });
    }
};

// 5. DELETE SUPPLIER
const deleteSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findByIdAndDelete(
            req.params.id
        );

        if (!supplier) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.status(200).json({
            message: "Supplier deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    addSupplier,
    getAllSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier
};
