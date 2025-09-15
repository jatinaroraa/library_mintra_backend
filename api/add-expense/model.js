
const mongoose = require('mongoose');
const addMoreSchema = new mongoose.Schema({
  amount: {
    type: String,
  },
  description: {
    type: String
  }
});
const addExpenseSchema = new mongoose.Schema({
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
  date: {
    type: String,
    required: true
  },
  tital: {
    type: String,
    required: true
  },
  add_expense_amount: [addMoreSchema],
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

module.exports = mongoose.model('add_expenses', addExpenseSchema);
