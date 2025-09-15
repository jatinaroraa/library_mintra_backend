
const mongoose = require('mongoose');

const smsSchema = new mongoose.Schema({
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
  credit_sms: {
    type: Number,
    default: 0
  },
  left_sms: {
    type: Number,
    default: 0
  },
  used_sms: {
    type: Number,
    default: 0
  },
  message: {
    type: String
  },
  sms_count: {
    type: Number,
    default: 0
  },
  mobile_no: {
    type: String
  },
  template_name: {
    type: String
  },
    template_id: {
    type: String
  },
    route: {
    type: String
  },
  sms_type: {
    type: String,
    enum: ['SMS', 'WHATSAPP', ''],
    default: ''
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

module.exports = mongoose.model('sms_counter', smsSchema);
