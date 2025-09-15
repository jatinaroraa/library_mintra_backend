
const mongoose = require('mongoose');
const permissionSchema = new mongoose.Schema({
  view: {
    type: Boolean,
    default: false,
  },
  edit: {
    type: Boolean,
    default: false,
  },
  delete: {
    type: Boolean,
    default: false,
  },
  print: {
    type: Boolean,
    default: false,
  },
  user: {
    type: Boolean,
    default: false,
  },
  collection: {
    type: Boolean,
    default: false,
  },
  expense: {
    type: Boolean,
    default: false,
  },
  master: {
    type: Boolean,
    default: false,
  },
  add: {
    type: Boolean,
    default: false,
  },
  hide_mobile: {
    type: Boolean,
    default: false,
  }
});
const userManagmentSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  user_id: {
    type: String,
    required: true
  },
  library_id: {
    type: String,
    required: true
  },  
  name: {
    type: String,
    required: true
  },
  user_type: {
    type: String,
    required: true
  },
  mobile_number: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  confirm_password: {
    type: String,
    required: true
  },
  isActiveAt: {
    type: Boolean,
    default: false,
  },
  permissions:[permissionSchema],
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

module.exports = mongoose.model('user_managments', userManagmentSchema);
