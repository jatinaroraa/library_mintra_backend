

const paymentModel = require('./model');
const { paymentIdAutoI } = require('../../services/autoIUniqId');
const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,  
  key_secret: process.env.RAZORPAY_SECRET, 
});

const create = async (req, res) => {
  try {
    const user_id = req.user?.id;
    // Generate a new unique payment ID
    const newId = await paymentIdAutoI();
    const { member_id, library_id, payment_type, payment_name, payment_method, price,discount_price,referral_point,free_sms,total_price, payment_days, coupan_code, coupan_amount, status } = req.body;
    // Validate required fields
    if (!library_id || !payment_type || !payment_name || total_price === undefined) {
      return res.status(400).json({ status: false, msg: "All fields are required" });
    }

    // **Step 1: Handle Free Plan Activation**
    if (total_price <= 0) {
      const freePayment = new paymentModel({
        id: newId,
        user_id,
        member_id,
        library_id,
        payment_type,
        payment_name,
        payment_method: payment_method,
        payment_days,
        price,
        discount_price,
        referral_point,
        free_sms,
        total_price: 0, // Free plan
        coupan_amount: coupan_amount || 0,
        coupan_code: coupan_code || null,
        status: "COMPLETED", // Marked as completed immediately
        razorpay_order_id: null, // No Razorpay order needed
      });
      await freePayment.save();
      return res.status(200).json({ status: true, msg: "Free plan activated successfully." });
    }

    const orderOptions = {
      amount: total_price * 100, // Convert to paisa
      currency: "INR",
      receipt: `receipt_${newId}`,
      payment_capture: 1, // Auto-capture payment
    };

    const order = await razorpay.orders.create(orderOptions);

    // **Step 3: Save Order Details in Database**
    const paymentRecord = new paymentModel({
      id: newId,
      user_id,
      member_id,
      library_id,
      payment_type,
      payment_name,
      payment_method,
      payment_days,
      price,
      discount_price,
      referral_point,
      free_sms,
      total_price,
      coupan_amount: coupan_amount || 0,
      coupan_code: coupan_code || null,
      status: status || "PENDING", // Default status is PENDING
      razorpay_order_id: order.id, // Save the Razorpay order ID
    });
    await paymentRecord.save();
    // **Step 4: Return Order Details to Client**
    res.status(200).json({
      status: true,
      msg: "Order created successfully, proceed with payment.",
      order_id: order.id,
      amount: total_price,
      currency: "INR",
      data: paymentRecord,
    });

  } catch (err) {
    console.error("Error while creating order:", err);
    res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};


const verifyPayment = async (req, res) => {
  try {
    const { payment_id, order_id } = req.body;

    if (!payment_id || !order_id) {
      return res.status(400).json({ status: false, msg: 'Payment ID and Order ID required' });
    }

    // Find the order in the database
    const payment = await paymentModel.findOne({ razorpay_order_id: order_id });

    if (!payment) {
      return res.status(404).json({ status: false, msg: 'Order not found' });
    }

    // Mark the payment as successful
    payment.status = 'COMPLETED';
    payment.razorpay_payment_id = payment_id;
    await payment.save();

    res.status(200).json({ status: true, msg: 'Payment verified successfully', data: payment });
  } catch (err) {
    console.error('Error verifying payment:', err.message);
    res.status(500).json({ status: false, msg: 'Payment verification failed' });
  }
};


const update = async (req, res) => {
  try {
    const { member_id,library_id,payment_type,payment_name,total_price,coupan_code,coupan_amount,day,month,year,start_date,end_date} = req.body;

    // Find the record to update
    const record = await paymentModel.findOne({ id:req.params.id }); // Match by ID and user_id for security
    if (!record) {
      return res.status(404).json({ status: false, msg: 'Record not found' });
    }

    // Update fields if provided
    record.member_id = member_id,
    record.library_id = library_id,
    record.payment_type = payment_type,
    record.payment_name = payment_name,
    record.total_price = total_price,
    record.coupan_code = coupan_code,
    record.coupan_amount = coupan_amount,
    record.day = day,
    record.month = month,
    record.year = year,
    record.start_date = start_date,
    record.end_date = end_date,

    // Save the updated record
    await record.save();
    res.status(200).json({status: true,msg: 'Updated Successfully',data: record,});
  } catch (err) {
    console.error('Error while updating record:', err.message);
    res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
    });
  }
};

const get = async (req, res) => {
  try {
    const payment = await paymentModel.find();
    if (!payment.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:payment });
  }
  return res.status(200).json({status:true, msg: "ok", data:payment });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
const getById = async (req, res) => {
  try {

    const payment = await paymentModel.find({id:req.params.id});
    if (!payment.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:payment[0] });
  }
  return res.status(200).json({status:true, msg: "ok", data:payment[0] });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
const getByLibraryId = async (req, res) => {
  try {

    const payment = await paymentModel.find({library_id:req.params.id});
    if (!payment.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:payment });
  }
  return res.status(200).json({status:true, msg: "ok", data:payment });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
const deleted = async (req, res) => {
  try {

    const payment = await paymentModel.deleteOne({id:req.params.id});
    if (!payment) {
      return res.status(404).json({status:false, msg: 'No data found',data:payment });
  }
  return res.status(200).json({status:true, msg: "Deleted Successfully.", data:payment });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
module.exports = {
    create,
    verifyPayment,
    update,
    get,
    getById,
    getByLibraryId,
    deleted
}