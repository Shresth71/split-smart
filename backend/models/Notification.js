const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['expense_added', 'settlement_request', 'settlement_paid', 'friend_added'],
    required: true,
  },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  relatedGroup: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
