
const mongoose = require('mongoose');

const sliderSchema = new mongoose.Schema({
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
  name: {
    type: String,

  },
  heading: {
    type: String,

  },
  image: {
    type: String,

  },
  type_custom: {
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

module.exports = mongoose.model('sliders', sliderSchema);
