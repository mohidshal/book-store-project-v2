const express = require('express');
const Order = require('../models/Order');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

// GET /api/orders  - is seller ke orders
router.get('/', async (req, res, next) => {
  try {
    const orders = await Order.find({ seller: req.sellerId })
      .populate('book', 'title')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// PUT /api/orders/:id/status  - order status change
router.put('/:id/status', async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, seller: req.sellerId });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = req.body.status;
    await order.save();
    res.json(order);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
