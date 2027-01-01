const jwt = require('jsonwebtoken');

// Sirf admin token allow. Alag secret hai, is liye seller token yahan nahi chalta.
module.exports = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET);
    if (decoded.role !== 'admin') throw new Error();
    next();
  } catch (err) {
    res.status(401).json({ message: 'Admin login required' });
  }
};
