
const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
  shift_name: {
    type: String,
    required: true
  },
  isActiveAt: {
    type: Boolean,
    default: true
  },
  deletedAt: {
    type: Boolean,
    default: false
  },
});
const PlanManagementSchema = new mongoose.Schema({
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
  plan_name: {
    type: String,
    required: true
  },
  amount: {
    type: String,
    required: true
  },
  duration_day: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  shifts:[shiftSchema],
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

module.exports = mongoose.model('plan_managements', PlanManagementSchema);
