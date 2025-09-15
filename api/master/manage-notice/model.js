
const mongoose = require('mongoose');

const ManageNoticeSchema = new mongoose.Schema({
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
    type: String,
    required: true
  },
  notice_name: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  start_date: {
    type: String,
    required: true
  },
  end_date: {
    type: String,
    required: true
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

module.exports = mongoose.model('manage_notices', ManageNoticeSchema);
