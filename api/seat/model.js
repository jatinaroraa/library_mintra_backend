
const mongoose = require('mongoose');

const seatsSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  seat_id: {
    type: Number,
    required: true
  },
  user_id: {
    type: Number,
    required: true
  },
  library_id: {
    type: String,
    required: true
  },
  seat_name: {
    type: String,
    required: true,
  },
  shift: {
    type: String,
    enum: ['MORNING', 'AFTERNOON', 'EVENING','NIGHT','FULLDAY']
  },
  no_of_seat: {
    type: String,
    required: true,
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
    enum: ['BOOKED', 'REJECTED','UNBOOKED'],
    default: 'UNBOOKED',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date
  },
});

module.exports = mongoose.model('seats', seatsSchema);
