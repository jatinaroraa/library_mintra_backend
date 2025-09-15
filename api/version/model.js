
const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  version: {
    type: String,
    required: true
  },
  app_types: {
    type: String,
    required: true
  },
  app_url: {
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

module.exports = mongoose.model('version', versionSchema);
