
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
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
  payment_name: {
    type: String,
    enum: ['TRIAL', 'MONTHLY', 'QUARTERLY', 'STATER', 'BUSINESS', 'PREMIER', 'PROFESSIONAL', 'OTHER']
  },
  payment_type: {
    type: String
  },
  payment_method: {
    type: String,
    enum: ['LIBRARY', 'SMS', 'WHATSAPP']
  },
  payment_days: {
    type: String
  },
  price: {
    type: String
  },
  discount_price: {
    type: String
  },
  free_sms: {
    type: Number
  },
  referral_point: {
    type: Number
  },
  total_price: {
    type: String
  },
  coupan_code: {
    type: String
  },
  coupan_amount: {
    type: String
  },
  razorpay_order_id: {
    type: String
  },
  razorpay_payment_id: {
    type: String
  },
  status: {
    type: String,
    enum: ['COMPLETED', 'FAIELD', 'REJECTED', 'PENDING', 'PROCESSING'],
    default: 'PENDING',
  },
  isActiveAt: {
    type: Boolean,
    default: true,
  },
  deletedAt: {
    type: Boolean,
    default: false,
  },
    start_date: {
    type: Date,
    default: Date.now,
  },
    end_date: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date
  },
});

module.exports = mongoose.model('payment', paymentSchema);
