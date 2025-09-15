
const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
  name: {
    type: String
  },
  email: {
    type: String
  },
  number: {
    type: String
  },
  message: {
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

module.exports = mongoose.model('form-inquirys', inquirySchema);
