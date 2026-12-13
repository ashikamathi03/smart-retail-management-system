
const express = require("express");

const router = express.Router();

const {
    addRestock,
    getAllRestocks,
    getRestockById
} = require("../controllers/restockController");

// 1. Add restock
router.post("/", addRestock);

// 2. Get all restock records
router.get("/", getAllRestocks);

// 3. Get restock by ID
router.get("/:id", getRestockById);

module.exports = router;
