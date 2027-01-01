const express = require('express');
const fs = require('fs');
const path = require('path');
const Book = require('../models/Book');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Saray book routes protected hain
router.use(auth);

// Purani pictures delete karne ka function
const deleteImages = (images) => {
  images.forEach((img) => {
    fs.unlink(path.join(__dirname, '..', img), () => {});
  });
};

// GET /api/books  - is seller ki saari books
router.get('/', async (req, res, next) => {
  try {
    const books = await Book.find({ seller: req.sellerId }).sort('-createdAt');
    res.json(books);
  } catch (err) {
    next(err);
  }
});

// POST /api/books  - nayi book add (pictures ke sath)
router.post('/', upload.array('images', 4), async (req, res, next) => {
  try {
    const { title, author, description, price, stock, condition } = req.body;
    const images = req.files.map((file) => '/uploads/' + file.filename);

    const book = await Book.create({
      seller: req.sellerId,
      title, author, description, price, stock, condition, images,
    });

    res.status(201).json(book);
  } catch (err) {
    next(err);
  }
});

// PUT /api/books/:id  - book edit
router.put('/:id', upload.array('images', 4), async (req, res, next) => {
  try {
    const book = await Book.findOne({ _id: req.params.id, seller: req.sellerId });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const { title, author, description, price, stock, condition } = req.body;
    book.title = title;
    book.author = author;
    book.description = description;
    book.price = price;
    book.stock = stock;
    book.condition = condition;

    // Agar nayi pictures aayi hain to purani replace ho jayen gi
    if (req.files.length > 0) {
      deleteImages(book.images);
      book.images = req.files.map((file) => '/uploads/' + file.filename);
    }

    await book.save();
    res.json(book);
  } catch (err) {
    next(err);
  }
});

// PUT /api/books/:id/stock  - sirf stock update
router.put('/:id/stock', async (req, res, next) => {
  try {
    const book = await Book.findOne({ _id: req.params.id, seller: req.sellerId });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    book.stock = req.body.stock;
    await book.save();
    res.json(book);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/books/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const book = await Book.findOneAndDelete({ _id: req.params.id, seller: req.sellerId });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    deleteImages(book.images);
    res.json({ message: 'Book deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
