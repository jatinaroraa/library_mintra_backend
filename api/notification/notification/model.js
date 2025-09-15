
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    id: {
    type: Number,
    required: true,
    unique: true
  },
  user_id: {
    type: Number,
    required: true
  },
  library_id: {
    type: String
  },
  title: {
    type: String,
  }, 
  message: {
    type: String,
  },
  notification_type: {
    type: String,
    enum: ['ADMIN', 'USER'],
  },
  isActiveAt: {
    type: Boolean,
    default: true,
  },
  deletedAt: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'REJECTED','PENDING'],
    default: 'ACTIVE',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date
  },
});

module.exports = mongoose.model('notifications', notificationSchema);
