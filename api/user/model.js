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
  confirm_password: {
    type: String,
  },
  token: {
    type: String
  },
  isActiveAt: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'REJECTED','PENDING'],
    default: 'PENDING',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date
  },
});

module.exports = mongoose.model('users', usersSchema);
