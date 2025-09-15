
const mongoose = require('mongoose');

const membersSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  member_id: {
    type: Number,
    required: true
  },
  payment_id: {
    type: Number,
  },
  bill_date: {
    type: String 
   },
  user_id: {
    type: Number,
    required: true
  },
  library_id: {
    type: String,
    required: true
  },
  plan: {
    type: String,
  },
  plan_amount: {
    type: String,
  },
  bill_date: {
    type: String
  },
  name: {
    type: String
  },
  method: {
    type: String
  },
  cheque_number: {
    type: String
  },
  bank_name: {
    type: String
  },
  cheque_date: {
    type: String
  },
  card_number: {
    type: String
  },
  transaction_details: { 
    type: String
  },
  insert_surcharge: {
    type: String
  },
  payment_mode: {
    type: String
  },
  online_tra_details: {
    type: String
  },
  paid_amount: {
    type: String
  },
  due_amount_date: {
    type: String
  },
  details: {
    type: String
  },
  pay_type: {
    type: String,
    enum: ["ADD_PAY", "BILL_PAY",''],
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

module.exports = mongoose.model('members-add-pay', membersSchema);
