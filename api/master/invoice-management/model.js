
const mongoose = require('mongoose');

const InvoiceManagementSchema = new mongoose.Schema({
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
    required: true
  },
  invoice_number: {
    type: String
  },
  name: {
    type: String
  },
  plan: {
    type: String
  },
  paid_amount: {
    type: String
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

module.exports = mongoose.model('invoice_managements', InvoiceManagementSchema);
