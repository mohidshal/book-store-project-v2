const router = require('express').Router();
const Seller = require('../../models/Seller');
const Book = require('../../models/Book');

router.use(require('../middleware/adminAuth'));

router.get('/', async (req, res, next) => {
  try {
    const sellers = await Seller.find().select('-password').sort('-createdAt').lean();
    const counts = await Book.aggregate([{ $group: { _id: '$seller', n: { $sum: 1 } } }]);
    const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    res.json(sellers.map((s) => ({ ...s, books: map[String(s._id)] || 0 })));
  } catch (err) { next(err); }
});

// strict:false => team ka Seller model badle baghair isBlocked field save hota hai
router.put('/:id/block', async (req, res, next) => {
  try {
    await Seller.updateOne({ _id: req.params.id }, { $set: { isBlocked: !!req.body.isBlocked } }, { strict: false });
    res.json({ message: 'Updated' });
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await Book.deleteMany({ seller: req.params.id });
    await Seller.findByIdAndDelete(req.params.id);
    res.json({ message: 'Seller and books deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
