
const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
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
  member_id: {
    type: Number,
  },
  date: {
    type: String,
  },
  in_time: {
    type: String,
  },
  out_time: {
    type: String,
  },
  name: {
    type: String,
  },
  live_expired: {
    type: String,
  },
  member_type: {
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
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date
  },
});

module.exports = mongoose.model('attendance', attendanceSchema);
