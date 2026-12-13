
const mongoose = require("mongoose");

const restockSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        quantityAdded: {
            type: Number,
            required: true,
            min: 1
        },

        previousStock: {
            type: Number,
            required: true,
            min: 0
        },

        newStock: {
            type: Number,
            required: true,
            min: 0
        },

        supplier: {
            type: String,
            trim: true,
            default: "Not specified"
        },

        purchaseDate: {
            type: Date,
            default: Date.now
        },

        notes: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Restock", restockSchema);
