// Admin Panel server (team ke server se alag). Run: node admin/server.js
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const missing = ['MONGO_URI', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'ADMIN_JWT_SECRET'].filter((k) => !process.env[k]);
if (missing.length) {
  console.log('Missing in .env:', missing.join(', '));
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/admin', require('./routes/auth'));
app.use('/api/admin/reports', require('./routes/reports'));
app.use('/api/admin/users', require('./routes/users'));
app.use('/api/admin/sellers', require('./routes/sellers'));
app.use('/api/admin/books', require('./routes/books'));
app.use('/api/admin/stats', require('./routes/stats'));
app.use(require('../middleware/errorHandler')); // team wala error handler reuse

const PORT = process.env.ADMIN_PORT || process.env.PORT || 5001;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log('Admin Panel: http://localhost:' + PORT)))
  .catch((err) => console.log('DB error:', err.message));
