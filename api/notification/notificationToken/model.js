
const mongoose = require('mongoose');

const notificationTokenSchema = new mongoose.Schema({
    id: {
    type: Number,
    required: true,
    unique: true
  },
  user_id: {
    type: Number,
    required: true
  },
  os_type: {
    type: String,
    required: true,
  },
  os_version: {
    type: String,
    required: true,
  },
  device_name: {
    type: String,
    required: true,
  },
  device_model: {
    type: String,
    required: true,
  },
  token: {
    type: String,
    required: true,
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

module.exports = mongoose.model('notification_tokens', notificationTokenSchema);
