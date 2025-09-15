
const mongoose = require('mongoose');

const AddFollowUpSchema = new mongoose.Schema({
  inquiry_id: {
    type: Number,
  },
  date: {
    type: String,
  },
  follow_date: {
    type: String,
  },
  description: {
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
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date
  },
});
const inquirySchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  user_id: {
    type: Number,
    required: true
  },
  member_id: {
    type: Number
  },
  library_id: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  number: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
    plan_id: {
    type: Number,
    required: true
  },
  plan: {
    type: String,
    required: true
  },
  plan_amount: {
    type: String,
    required: true
  },
  follow_up: {
    type: String,
    required: true
  },
  discription: {
    type: String,
    required: true
  },
  add_follow_up: [AddFollowUpSchema],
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

module.exports = mongoose.model('inquirys', inquirySchema);
