
const Sales = require("../models/Sales");
const Customer = require("../models/Customer");
const Product = require("../models/product");
// 1. ADD NEW SALE
const addSale = async (req, res) => {
    try {
        const {
            invoiceNumber,
            customer,
            products,
            paymentMethod
        } = req.body;

        // Check customer
        const existingCustomer = await Customer.findById(customer);

        if (!existingCustomer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        // Calculate product subtotals and total
        let totalAmount = 0;
        const saleProducts = [];

        for (const item of products) {
            const existingProduct = await Product.findById(item.product);

            if (!existingProduct) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            if (item.quantity < 1) {
                return res.status(400).json({
                    message: "Quantity must be at least 1"
                });
            }

            if (existingProduct.quantity < item.quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${existingProduct.productName}`
                });
            }

            const unitPrice = existingProduct.price;
            const subtotal = unitPrice * item.quantity;

            totalAmount += subtotal;

            saleProducts.push({
                product: item.product,
                quantity: item.quantity,
                unitPrice,
                subtotal
            });
        }

        // Create sale
        const newSale = new Sales({
            invoiceNumber,
            customer,
            products: saleProducts,
            totalAmount,
            paymentMethod
        });

        const savedSale = await newSale.save();

        // Reduce product stock
        for (const item of saleProducts) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: { quantity: -item.quantity }
                }
            );
        }

        res.status(201).json({
            message: "Sale recorded successfully",
            sale: savedSale
        });

    } catch (error) {
        res.status(500).json({
            message: "Error recording sale",
            error: error.message
        });
    }
};


// 2. GET ALL SALES
const getAllSales = async (req, res) => {
    try {
        const sales = await Sales.find()
            .populate("customer")
            .populate("products.product");

        res.status(200).json(sales);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching sales",
            error: error.message
        });
    }
};


// 3. GET SALE BY ID
const getSaleById = async (req, res) => {
    try {
        const sale = await Sales.findById(req.params.id)
            .populate("customer")
            .populate("products.product");

        if (!sale) {
            return res.status(404).json({
                message: "Sale not found"
            });
        }

        res.status(200).json(sale);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching sale",
            error: error.message
        });
    }
};


// 4. DELETE SALE
const deleteSale = async (req, res) => {
    try {
        const sale = await Sales.findById(req.params.id);

        if (!sale) {
            return res.status(404).json({
                message: "Sale not found"
            });
        }

        // Restore product stock
        for (const item of sale.products) {
            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: { quantity: item.quantity }
                }
            );
        }

        await Sales.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Sale deleted and stock restored successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting sale",
            error: error.message
        });
    }
};


module.exports = {
    addSale,
    getAllSales,
    getSaleById,
    deleteSale
};
