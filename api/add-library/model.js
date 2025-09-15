const mongoose = require('mongoose');

const addLibrarySchema = new mongoose.Schema({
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
    required: true,
    unique: true
  },
  organisation_logo: {
    type: String,
  },
  registration_no: {
    type: String,
  }, 
  category: {
    type: String,
  },
  organisation_name: {
    type: String,
  },
  address_line_1: {
    type: String,
  },
  address_line_2: {
    type: String,
  },
  city: {
    type: String,
  },
  state: {
    type: String,
  },
  mobile_no: {
    type: String,
    required: true,
  },
  owner_mobile_no: {
    type: String,
  },
  email: {
    type: String,
    required: true,
  },
  owner_mobile_no: {
    type: String,
  },
  website: {
    type: String
  },
  tax_no: {
    type: String
  },
  country: {
    type: String,
  },
  currency: {
    type: String,
  },
  terms_conditions: {
    type: String,
  },
  send_msg: {
    type: Boolean,
    default: false,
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

module.exports = mongoose.model('add_libraries', addLibrarySchema);
