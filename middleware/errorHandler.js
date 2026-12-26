// Centralized error handler - saray errors yahan aate hain
module.exports = (err, req, res, next) => {
  console.log(err.message);

  // Mongoose validation error (e.g. title missing)
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ message });
  }

  // Duplicate email
  if (err.code === 11000) {
    return res.status(400).json({ message: 'This email is already registered' });
  }

  // Wrong id format
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID' });
  }

  // Multer error (file bohat bari hai)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Each picture must be under 2MB' });
  }

  res.status(500).json({ message: err.message || 'Something went wrong' });
};
