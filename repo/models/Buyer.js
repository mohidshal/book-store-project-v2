
const mongoose = require("mongoose");

// Buyer database schema
const buyerSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    isBlocked: { type: Boolean, default: false }

}, {
    timestamps: true,
    collection: "buyers"
});

module.exports = mongoose.model("Buyer", buyerSchema);
