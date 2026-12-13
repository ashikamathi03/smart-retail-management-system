
const Inventory = require("../models/Inventory");
const Product = require("../models/product");

// 1. ADD INVENTORY
const addInventory = async (req, res) => {
    try {
        console.log("INVENTORY CONTROLLER CALLED");

        const { product, minimumStock } = req.body;

        const existingProduct = await Product.findById(product);

        if (!existingProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const existingInventory = await Inventory.findOne({ product });

        if (existingInventory) {
            return res.status(400).json({
                message: "Inventory already exists for this product"
            });
        }

        const inventory = new Inventory({
            product: existingProduct._id,
            currentStock: existingProduct.quantity,
            minimumStock: minimumStock ?? 10
        });

        await inventory.save();

        res.status(201).json({
            message: "Inventory added successfully",
            inventory
        });

    } catch (error) {
        console.error("Inventory Error:", error);

        res.status(500).json({
            message: "Error adding inventory",
            error: error.message
        });
    }
};

// 2. GET ALL INVENTORY
const getAllInventory = async (req, res) => {
    try {
        const inventory = await Inventory.find()
            .populate("product");

        res.status(200).json(inventory);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. GET INVENTORY BY ID
const getInventoryById = async (req, res) => {
    try {
        const inventory = await Inventory.findById(req.params.id)
            .populate("product");

        if (!inventory) {
            return res.status(404).json({
                message: "Inventory not found"
            });
        }

        res.status(200).json(inventory);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. UPDATE INVENTORY
const updateInventory = async (req, res) => {
    try {
        const inventory = await Inventory.findById(req.params.id);

        if (!inventory) {
            return res.status(404).json({
                message: "Inventory not found"
            });
        }

        const { currentStock, minimumStock } = req.body;

        if (currentStock !== undefined) {
            if (
                typeof currentStock !== "number" ||
                !Number.isFinite(currentStock) ||
                currentStock < 0
            ) {
                return res.status(400).json({
                    message: "Invalid stock quantity"
                });
            }

            inventory.currentStock = currentStock;

            await Product.findByIdAndUpdate(
                inventory.product,
                { quantity: currentStock }
            );
        }

        if (minimumStock !== undefined) {
            if (
                typeof minimumStock !== "number" ||
                !Number.isFinite(minimumStock) ||
                minimumStock < 0
            ) {
                return res.status(400).json({
                    message: "Invalid minimum stock"
                });
            }

            inventory.minimumStock = minimumStock;
        }

        inventory.lastUpdated = new Date();

        await inventory.save();

        res.status(200).json({
            message: "Inventory updated successfully",
            inventory
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 5. DELETE INVENTORY
const deleteInventory = async (req, res) => {
    try {
        const inventory = await Inventory.findByIdAndDelete(
            req.params.id
        );

        if (!inventory) {
            return res.status(404).json({
                message: "Inventory not found"
            });
        }

        res.status(200).json({
            message: "Inventory deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 6. GET LOW STOCK INVENTORY
const getLowStockInventory = async (req, res) => {
    try {
        const lowStockItems = await Inventory.find({
            $expr: {
                $lt: ["$currentStock", "$minimumStock"]
            }
        }).populate("product");

        res.status(200).json({
            count: lowStockItems.length,
            message: "Low stock inventory fetched successfully",
            lowStockItems
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    addInventory,
    getAllInventory,
    getInventoryById,
    updateInventory,
    deleteInventory,
    getLowStockInventory
};
