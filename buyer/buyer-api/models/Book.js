
const mongoose = require("mongoose");

// Book schema for Buyer Panel
const bookSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    author: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true
    },

    description: {
        type: String,
        default: ""
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    condition: {
        type: String,
        enum: ["New", "Like New", "Good", "Fair"],
        default: "Good"
    },

    images: {
        type: [String],
        default: []
    },

    sellerName: {
        type: String,
        default: "Sample Seller"
    },

    // Mark sample records for demonstration
    isDemo: {
        type: Boolean,
        default: false
    },

    demoKey: {
        type: String,
        sparse: true,
        unique: true
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true,
    collection: "books"
});

module.exports = mongoose.model("Book", bookSchema);
