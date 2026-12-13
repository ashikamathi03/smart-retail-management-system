
const express = require("express");

const router = express.Router();

const {
    getExpiredProducts,
    getExpiringSoonProducts,
    getExpiryReport
} = require("../controllers/expiryController");

// 1. Get expired products
router.get("/expired", getExpiredProducts);

// 2. Get products expiring soon
router.get("/expiring-soon", getExpiringSoonProducts);

// 3. Get complete expiry report
router.get("/report", getExpiryReport);

module.exports = router;
