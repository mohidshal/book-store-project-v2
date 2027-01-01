// Users = buyers. Buyer panel doosra member bana raha hai, is liye "users" collection seedha parhte hain.
const router = require('express').Router();
const mongoose = require('mongoose');
const Order = require('../../models/Order');

router.use(require('../middleware/adminAuth'));
const users = () => mongoose.connection.collection('buyers');
const toId = (id) => new mongoose.mongo.ObjectId(id);

router.get('/', async (req, res, next) => {
  try {
    const list = await users().find({}, { projection: { password: 0 } }).toArray();
    // Orders se buyers (jab tak registration nahi bani)
    const buyers = await Order.aggregate([
      { $group: { _id: { name: '$buyerName', phone: '$buyerPhone' }, orders: { $sum: 1 }, spent: { $sum: '$totalPrice' } } },
    ]);
    res.json({ list, buyers });
  } catch (err) { next(err); }
});

router.put('/:id/block', async (req, res, next) => {
  try {
    await users().updateOne({ _id: toId(req.params.id) }, { $set: { isBlocked: !!req.body.isBlocked } });
    res.json({ message: 'Updated' });
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await users().deleteOne({ _id: toId(req.params.id) });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
