const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const errorHandler = require('./middleware/errorHandler');

const missing = ['MONGO_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'ADMIN_JWT_SECRET'].filter((k) => !process.env[k]);
if (missing.length) {
  console.log('Missing in .env:', missing.join(', '));
  process.exit(1);
}

fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Frontend files (public folder) aur uploaded pictures
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Buyer aur Admin panel
app.use('/buyer', express.static(path.join(__dirname, 'buyer', 'public')));
app.use('/admin', express.static(path.join(__dirname, 'admin', 'public')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', require('./routes/books'));
app.use('/api/orders', require('./routes/orders'));

app.use('/api/buyers', require('./buyer/routes/buyers'));
app.use('/api/buyer/books', require('./buyer/routes/books'));
app.use('/api/buyer/orders', require('./buyer/routes/orders'));

app.use('/api/admin', require('./admin/routes/auth'));
app.use('/api/admin/reports', require('./admin/routes/reports'));
app.use('/api/admin/users', require('./admin/routes/users'));
app.use('/api/admin/sellers', require('./admin/routes/sellers'));
app.use('/api/admin/books', require('./admin/routes/books'));
app.use('/api/admin/stats', require('./admin/routes/stats'));

// Error handler hamesha sab routes ke baad
app.use(errorHandler);

// Database connect karke server start
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () =>
      console.log('Server running on http://localhost:' + (process.env.PORT || 5000))
    );
  })
  .catch((err) => console.log('DB error:', err.message));
