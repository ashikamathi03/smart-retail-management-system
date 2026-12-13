
const Restock = require("../models/Restock");
const Inventory = require("../models/Inventory");
const Product = require("../models/product");

// 1. ADD RESTOCK
const addRestock = async (req, res) => {
    try {
        const { product, quantityAdded, supplier, purchaseDate, notes } = req.body;

        // Validate quantity
        if (
            typeof quantityAdded !== "number" ||
            !Number.isInteger(quantityAdded) ||
            quantityAdded <= 0
        ) {
            return res.status(400).json({
                message: "Quantity added must be a positive whole number"
            });
        }

        // Find product
        const existingProduct = await Product.findById(product);

        if (!existingProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        // Find inventory
        const inventory = await Inventory.findOne({ product });

        if (!inventory) {
            return res.status(404).json({
                message: "Inventory record not found"
            });
        }

        // Calculate stock
        const previousStock = inventory.currentStock;
        const newStock = previousStock + quantityAdded;

        // Create restock record
        const restock = new Restock({
            product,
            quantityAdded,
            previousStock,
            newStock,
            supplier: supplier || existingProduct.supplier,
            purchaseDate: purchaseDate || new Date(),
            notes: notes || ""
        });

        // Update inventory
        inventory.currentStock = newStock;
        inventory.lastRestocked = restock.purchaseDate;
        inventory.lastUpdated = new Date();

        // Update product quantity
        existingProduct.quantity = newStock;

        // Save changes
        await restock.save();
        await inventory.save();
        await existingProduct.save();

        res.status(201).json({
            message: "Stock restocked successfully",
            restock,
            updatedStock: newStock
        });

    } catch (error) {
        res.status(500).json({
            message: "Error restocking product",
            error: error.message
        });
    }
};

// 2. GET ALL RESTOCK RECORDS
const getAllRestocks = async (req, res) => {
    try {
        const restocks = await Restock.find()
            .populate("product")
            .sort({ purchaseDate: -1 });

        res.status(200).json({
            count: restocks.length,
            restocks
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. GET RESTOCK BY ID
const getRestockById = async (req, res) => {
    try {
        const restock = await Restock.findById(req.params.id)
            .populate("product");

        if (!restock) {
            return res.status(404).json({
                message: "Restock record not found"
            });
        }

        res.status(200).json(restock);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    addRestock,
    getAllRestocks,
    getRestockById
};
