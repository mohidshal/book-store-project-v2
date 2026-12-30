const router = require('express').Router();
const Book = require('../../models/Book');
require('../../models/Seller');

router.use(require('../middleware/adminAuth'));

router.get('/', async (req, res, next) => {
  try {
    const books = await Book.find().populate('seller', 'shopName').sort('-createdAt').lean();
    res.json(books.map((b) => ({ ...b, approval: b.approval || 'Pending' })));
  } catch (err) { next(err); }
});

// Approve / Reject
router.put('/:id/approval', async (req, res, next) => {
  try {
    const { approval } = req.body;
    if (!['Approved', 'Rejected'].includes(approval)) return res.status(400).json({ message: 'Invalid status' });
    await Book.updateOne({ _id: req.params.id }, { $set: { approval } }, { strict: false });
    res.json({ message: 'Book ' + approval });
  } catch (err) { next(err); }
});

module.exports = router;
