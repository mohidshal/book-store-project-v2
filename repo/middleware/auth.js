const jwt = require('jsonwebtoken');

// Ye middleware check karta hai ke seller login hai ya nahi
const Seller = require('../models/Seller');

module.exports = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please login first' });
  }

  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const seller = decoded.id && (await Seller.findById(decoded.id).select('isBlocked'));
    if (!seller) return res.status(401).json({ message: 'Please login first' });
    if (seller.isBlocked) return res.status(401).json({ message: 'Account blocked' });
    req.sellerId = decoded.id; // aage routes me use hoga
    next();
  } catch (err) {
    res.status(401).json({ message: 'Session expired, please login again' });
  }
};
