const mongoose = require('mongoose');

const usersSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  number: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  otp: {
    type: String
  },
  token: {
    type: String
  },
  confirm_password: {
    type: String,
  },
  isActiveAt: {
    type: Boolean,
    default: true,
  },
  deletedAt: {
    type: Boolean,
    default: false,
  },
  role: {
    type: String,
    enum: ['ADMIN', 'OPERATER', 'SUB_ADMIN'],
    default: 'ADMIN',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date
  },
});

module.exports = mongoose.model('admin_users', usersSchema);
