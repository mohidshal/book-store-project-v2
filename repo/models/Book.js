const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
    title: { type: String, required: [true, 'Book title is required'], trim: true },
    author: { type: String, required: [true, 'Author name is required'], trim: true },
    description: { type: String, trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be greater than 0'] },
    stock: { type: Number, required: [true, 'Stock is required'], min: [0, 'Stock cannot be negative'], default: 1 },
    condition: {
      type: String,
      enum: { values: ['New', 'Like New', 'Good', 'Fair'], message: 'Invalid book condition' },
      default: 'Good',
    },
    images: [String], // picture ke paths, e.g. /uploads/123.jpg
    // Buyer panel ki fields
    category: { type: String, default: 'Uncategorized' },
    sellerName: { type: String, default: 'Book Seller' },
    isActive: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
    demoKey: { type: String, sparse: true, unique: true },
    // Admin panel
    approval: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);
