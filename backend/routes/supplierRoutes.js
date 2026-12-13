
const express = require("express");

const router = express.Router();

const {
    addSupplier,
    getAllSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier
} = require("../controllers/supplierController");

// 1. Add supplier
router.post("/", addSupplier);

// 2. Get all suppliers
router.get("/", getAllSuppliers);

// 3. Get supplier by ID
router.get("/:id", getSupplierById);

// 4. Update supplier
router.put("/:id", updateSupplier);

// 5. Delete supplier
router.delete("/:id", deleteSupplier);

module.exports = router;
