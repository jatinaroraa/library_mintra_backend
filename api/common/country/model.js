const mongoose = require('mongoose');

const citySchema = new mongoose.Schema({
  city_name: {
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

const stateSchema = new mongoose.Schema({
  state_name: {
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
  cities: [citySchema]
});

const countrySchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  country_name: {
    type: String,
    required: true
  },
  states: [stateSchema],
  isActiveAt: {
    type: Boolean,
    default: true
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

const CountryModel = mongoose.model('countrys', countrySchema);
module.exports = CountryModel;
