const router = require('express').Router();
const jwt = require('jsonwebtoken');

// POST /api/admin/login  (admin ki details .env se aati hain)
router.post('/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const { password } = req.body;

  if (email !== process.env.ADMIN_EMAIL.toLowerCase() || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  const token = jwt.sign({ role: 'admin' }, process.env.ADMIN_JWT_SECRET, { expiresIn: '1d' });
  res.json({ token });
});

module.exports = router;
