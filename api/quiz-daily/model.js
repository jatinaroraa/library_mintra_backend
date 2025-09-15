
const mongoose = require('mongoose');
const optionSchema = new mongoose.Schema({
  options: {
    type: String
  },
});

const quizSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  user_id: {
    type: Number,
    required: true
  },
  question: {
    type: String
  },
  options: { 
    type: [String],
    required: true
  },
  answer: {
    type: String
  },
  user_answer: {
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
// Custom validation for the option field
module.exports = mongoose.model('quiz-daily', quizSchema);
