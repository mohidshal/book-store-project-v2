const router = require('express').Router();
const mongoose = require('mongoose');
const Seller = require('../../models/Seller');
const Book = require('../../models/Book');
const Order = require('../../models/Order');
const Report = require('../models/Report');

router.use(require('../middleware/adminAuth'));

router.get('/', async (req, res, next) => {
  try {
    const [sellers, users, books, approved, rejected, orders, openReports, byStatus, top] = await Promise.all([
      Seller.countDocuments(),
      mongoose.connection.collection('buyers').countDocuments(),
      Book.countDocuments(),
      Book.collection.countDocuments({ approval: 'Approved' }),
      Book.collection.countDocuments({ approval: 'Rejected' }),
      Order.countDocuments(),
      Report.countDocuments({ status: 'Open' }),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$totalPrice' } } }]),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: '$seller', sales: { $sum: '$totalPrice' } } },
        { $sort: { sales: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'sellers', localField: '_id', foreignField: '_id', as: 'seller' } },
      ]),
    ]);

    res.json({
      cards: {
        Sellers: sellers, Users: users, Books: books, 'Pending books': books - approved - rejected,
        Orders: orders, 'Open reports': openReports,
        'Delivered revenue (Rs)': byStatus.find((s) => s._id === 'Delivered')?.total || 0,
      },
      ordersByStatus: byStatus.map((s) => ({ label: s._id, value: s.count })),
      topSellers: top.map((t) => ({ label: t.seller[0]?.shopName || 'Deleted seller', value: t.sales })),
    });
  } catch (err) { next(err); }
});

module.exports = router;
