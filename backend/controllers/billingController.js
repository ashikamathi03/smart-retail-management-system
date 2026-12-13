
const Billing = require("../models/Billing");
const Sales = require("../models/Sales");

// 1. CREATE BILL
const createBill = async (req, res) => {
    try {
        const { sale, discount = 0 } = req.body;

        // Find sale
        const existingSale = await Sales.findById(sale);

        if (!existingSale) {
            return res.status(404).json({
                message: "Sale not found"
            });
        }

        // Check whether bill already exists
        const existingBill = await Billing.findOne({ sale });

        if (existingBill) {
            return res.status(400).json({
                message: "Bill already exists for this sale"
            });
        }

        // Validate discount
        if (
            typeof discount !== "number" ||
            !Number.isFinite(discount) ||
            discount < 0 ||
            discount > existingSale.totalAmount
        ) {
            return res.status(400).json({
                message: "Invalid discount amount"
            });
        }

        const subtotal = existingSale.totalAmount;
        const totalAmount = subtotal - discount;

        // Create billing record
        const newBill = new Billing({
            invoiceNumber: existingSale.invoiceNumber,
            sale: existingSale._id,
            customer: existingSale.customer,
            subtotal,
            discount,
            totalAmount,
            paymentMethod: existingSale.paymentMethod
        });

        const savedBill = await newBill.save();

        res.status(201).json({
            message: "Bill generated successfully",
            bill: savedBill
        });

    } catch (error) {
        res.status(500).json({
            message: "Error generating bill",
            error: error.message
        });
    }
};


// 2. GET ALL BILLS
const getAllBills = async (req, res) => {
    try {
        const bills = await Billing.find()
            .populate("customer")
            .populate("sale");

        res.status(200).json(bills);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching bills",
            error: error.message
        });
    }
};


// 3. GET BILL BY ID
const getBillById = async (req, res) => {
    try {
        const bill = await Billing.findById(req.params.id)
            .populate("customer")
            .populate("sale");

        if (!bill) {
            return res.status(404).json({
                message: "Bill not found"
            });
        }

        res.status(200).json(bill);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching bill",
            error: error.message
        });
    }
};


// 4. DELETE BILL
const deleteBill = async (req, res) => {
    try {
        const bill = await Billing.findByIdAndDelete(req.params.id);

        if (!bill) {
            return res.status(404).json({
                message: "Bill not found"
            });
        }

        res.status(200).json({
            message: "Bill deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting bill",
            error: error.message
        });
    }
};


module.exports = {
    createBill,
    getAllBills,
    getBillById,
    deleteBill
};
