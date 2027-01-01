const router = require('express').Router();
const Report = require('../models/Report');
const adminAuth = require('../middleware/adminAuth');

// Public: buyer/seller panel se report bhejne ke liye
router.post('/submit', async (req, res, next) => {
  try {
    const { type, subject, message, reportedBy } = req.body;
    await Report.create({ type, subject, message, reportedBy });
    res.status(201).json({ message: 'Report sent' });
  } catch (err) { next(err); }
});

router.use(adminAuth);

router.get('/', async (req, res, next) => {
  try { res.json(await Report.find().sort('-createdAt')); } catch (err) { next(err); }
});

router.put('/:id/resolve', async (req, res, next) => {
  try {
    await Report.findByIdAndUpdate(req.params.id, { status: 'Resolved' });
    res.json({ message: 'Resolved' });
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await Report.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
