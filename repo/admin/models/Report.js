const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Book', 'Seller', 'User', 'Other'], default: 'Other' },
    subject: { type: String, required: [true, 'Subject is required'], trim: true },
    message: { type: String, required: [true, 'Message is required'], trim: true },
    reportedBy: { type: String, trim: true },
    status: { type: String, enum: ['Open', 'Resolved'], default: 'Open' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
