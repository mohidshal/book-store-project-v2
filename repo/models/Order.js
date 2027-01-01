const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
    buyerName: { type: String, required: true },
    buyerPhone: { type: String },
    address: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true },
    // Buyer panel ki fields
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Buyer', index: true },
    items: [
      {
        _id: false,
        book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
        title: String,
        author: String,
        image: String,
        unitPrice: Number,
        quantity: Number,
        lineTotal: Number,
      },
    ],
    shippingAddress: { fullName: String, phone: String, address: String, city: String },
    paymentMethod: { type: String, enum: ['COD'], default: 'COD' },
    subtotal: Number,
    deliveryFee: { type: Number, default: 0 },
    total: Number,
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
