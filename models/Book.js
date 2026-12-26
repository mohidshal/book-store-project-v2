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
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);
