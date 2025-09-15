const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  id: {
    type: Number,
  },
  plan: {
    type: String,
  },
  shift: {
    type: String,
  },
  plan_amount: {
    type: String,
  },
  start_date: {
    type: String,
  },
  end_date: {
    type: String,
  },
  method: {
    type: String,
  },
  bank_name: {
    type: String,
  },
  cheque_date: {
    type: String,
  },
  card_number: {
    type: String,
  },
  transaction_details: {
    type: String,
  },
  insert_surcharge: {
    type: String,
  },
  cheque_number: {
    type: String,
  },
  paid_amount: {
    type: String,
  },
  payment_mode: {
    type: String,
  },
  online_tra_details: {
    type: String,
  },
  due_amount_date: {
    type: String,
  },
  due_amount: {
    type: String,
  },
  enrollment_fee: { 
    type: String 
  },
  bill_type: {
    type: String 
   },
  bill_date: {
    type: String 
   },
  discount_type: {
     type: String 
    },
  discount: { 
    type: String 
  },
  text_amount: { 
    type: String 
  },
  details: {
    type: String,
  },
  pay_type: {
    type: String,
    enum: ["ADD_PAY", "BILL_PAY",''],
   },
  isActiveAt: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
  },
});
const otherDetailsSchema = new mongoose.Schema({
  other_image: {
    type: [String],
    default: [],
  },
  dob: {
    type: String,
  },
  email: {
    type: String,
  },
  home_phone_no: {
    type: String,
  },
  father_name: {
    type: String,
  },
  unique_id: {
    type: String,
  },
  institute: {
    type: String,
  },
  course: {
    type: String,
  },
  marriage_anniversary: {
    type: String,
  },
  time_from: {
    type: String,
  },
  time_to: {
    type: String,
  },
  remark: {
    type: String,
  },
});

const membersSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true,
  },
  member_id: {
    type: Number,
    required: true,
  },
  image: {
    type: String,
  },
  user_id: {
    type: Number,
    required: true,
  },
  library_id: {
    type: String,
    required: true,
  },
  shift: {
    type: String,
    enum: ["MORNING", "AFTERNOON", "EVENING", "NIGHT", "FULLDAY",''],
  },
  name: {
    type: String,
  },
  address: {
    type: String,
  },
  gender: {
    type: String,
  },
  mobile_number: {
    type: String,
  },
  password: {
    type: String,
  },
  otp: {
    type: String,
  },
  confirm_password: {
    type: String,
  },
  vip_member: {
    type: Boolean,
    default: false,
  },
  seat_no: {
    type: Number,
  },
  other_details: [otherDetailsSchema],
  payment: [paymentSchema],
  isActiveAt: {
    type: Boolean,
    default: true,
  },
  token: {
    type: String,
  },
  deletedAt: {
    type: Boolean,
    default: false,
  },
  freeze_start_date: {
    type: String,
  },
  freeze_end_date: {
    type: String,
  },
  freeze: {
    type: String,
    enum: ["FREEZED",  "UNFREEZED"],
    default: "UNFREEZED",
  },
  status: {
    type: String,
    enum: ["BLOCKED", "UNBLOCKED", "INACTIVE"],
    default: "UNBLOCKED",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
  },
});

module.exports = mongoose.model("members", membersSchema);
