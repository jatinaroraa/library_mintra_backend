const mongoose = require('mongoose');

const enrollmentFeeSchema = new mongoose.Schema({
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
  enrollment_fess: {
    type: String,
    required: true
  },
  isActiveAt: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'REJECTED','PENDING'],
    default: 'ACTIVE'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date
  }
});

const enrollmentFeeModel = mongoose.model('enrollment_fees', enrollmentFeeSchema);
module.exports = enrollmentFeeModel;
