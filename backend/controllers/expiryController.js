
const Product = require("../models/product");

// 1. GET EXPIRED PRODUCTS
const getExpiredProducts = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const products = await Product.find({
            expiryDate: {
                $ne: null,
                $lt: today
            }
        }).sort({ expiryDate: 1 });

        res.status(200).json({
            count: products.length,
            message: "Expired products fetched successfully",
            products
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. GET PRODUCTS EXPIRING SOON
const getExpiringSoonProducts = async (req, res) => {
    try {
        const days = Number(req.query.days) || 30;

        if (!Number.isInteger(days) || days < 1 || days > 365) {
            return res.status(400).json({
                message: "Days must be a whole number between 1 and 365"
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const futureDate = new Date(today);
        futureDate.setDate(futureDate.getDate() + days);

        const products = await Product.find({
            expiryDate: {
                $gte: today,
                $lte: futureDate
            }
        }).sort({ expiryDate: 1 });

        res.status(200).json({
            count: products.length,
            days,
            message: "Products expiring soon fetched successfully",
            products
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. GET ALL PRODUCTS WITH EXPIRY DATES
const getExpiryReport = async (req, res) => {
    try {
        const products = await Product.find({
            expiryDate: { $ne: null }
        }).sort({ expiryDate: 1 });

        res.status(200).json({
            count: products.length,
            message: "Expiry report fetched successfully",
            products
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    getExpiredProducts,
    getExpiringSoonProducts,
    getExpiryReport
};
