const mongoose = require("mongoose");

// Snapshot of each book at the time the buyer placed the order.
const orderItemSchema = new mongoose.Schema({
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        required: true
    },
    title: {
        type: String,
        required: true
    },
    author: {
        type: String,
        default: ""
    },
    image: {
        type: String,
        default: ""
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    lineTotal: {
        type: Number,
        required: true,
        min: 0
    }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Buyer",
        required: true,
        index: true
    },
    items: {
        type: [orderItemSchema],
        required: true,
        validate: {
            validator: items => Array.isArray(items) && items.length > 0,
            message: "An order must contain at least one book."
        }
    },
    shippingAddress: {
        fullName: { type: String, required: true, trim: true },
        phone: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true }
    },
    paymentMethod: {
        type: String,
        enum: ["COD"],
        default: "COD",
        required: true
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    deliveryFee: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    total: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"],
        default: "Pending",
        required: true
    }
}, {
    timestamps: true,
    collection: "orders"
});

module.exports = mongoose.model("Order", orderSchema);