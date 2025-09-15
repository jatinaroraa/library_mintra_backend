

const paymentModel = require('../payment/model');
const libraryModel = require('../add-library/model');
const smsModel = require('./model');
const { smsCounterIdAutoI } = require('../../services/autoIUniqId');
const { sendSMS } = require('../../services/template/sms-send');

const create = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { library_id, sms_count, message, sms_type, credit_sms, left_sms, used_sms, template_name, template_id, route, mobile_no } = req.body;
    // Check if all required fields are provided
    if (!user_id || !message || !template_name || !credit_sms) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }
    // Generate a new ID
    const newId = await smsCounterIdAutoI();

    // Create and save the new data
    const data = new smsModel({ id: newId, user_id, library_id, sms_count, message, sms_type, credit_sms, left_sms, used_sms, template_name, template_id, route, mobile_no });
    await data.save();
    sendSMS(route, mobile_no, message, template_id);
    res.status(200).json({ status: true, msg: 'Created Successfully', data, });
  } catch (err) {
    console.error('Error while creating record:', err.message);
    res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
    });
  }
};


const update = async (req, res) => {
  try {
    const { library_id, message, sms_count, sms_type, credit_sms, left_sms, used_sms, template_name, template_id, route, mobile_no } = req.body;
    // Find the record to update
    const record = await smsModel.findOne({ id: req.params.id }); // Match by ID and user_id for security
    if (!record) {
      return res.status(404).json({ status: false, msg: 'Record not found' });
    }

    // Update fields if provided
    record.library_id = library_id,
      record.message = message,
      record.sms_count = sms_count,
      record.sms_type = sms_type,
      record.credit_sms = credit_sms,
      record.left_sms = left_sms,
      record.used_sms = used_sms,
      record.template_name = template_name,
      record.template_id = template_id,
      record.route = route,
      record.mobile_no = mobile_no

    // Save the updated record
    await record.save();
    console.log("template_id",template_id);
    
    sendSMS(route, mobile_no, message, template_id);
    res.status(200).json({ status: true, msg: 'Updated Successfully', data: record, });
  } catch (err) {
    console.error('Error while updating record:', err.message);
    res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
    });
  }
};

const getByLibraryPayMethod = async (req, res) => {
  try {
    const { methods } = req.body;

    if (Array.isArray(methods) && methods.length > 0) {
      const sms = await paymentModel.find({
        library_id: req.params.library_id,
        payment_method: { $in: methods },
        deletedAt: false
      });

      if (!sms.length) {
        return res.status(404).json({ status: false, msg: 'No data found', data: sms });
      }

      // Totals from paymentModel
      const totals = sms.reduce(
        (acc, curr) => {
          acc.total_credit_sms += curr.free_sms || 0;
          acc.total_left_sms += curr.left_sms || 0;
          acc.total_used_sms += curr.used_sms || 0;
          return acc;
        },
        { total_credit_sms: 0, total_left_sms: 0, total_used_sms: 0 }
      );

      // Get sms_counter data from smsModel
      const sms_counter_data = await smsModel.find({ library_id: req.params.library_id, sms_type: { $in: methods }, });
      const sms_counter_totals = await smsModel.findOne({ library_id: req.params.library_id, sms_type: { $in: methods }, }).sort({ id: -1 });
      const library = await libraryModel.findOne({ library_id: req.params.library_id });

      return res.status(200).json({
        status: true,
        msg: "ok",
        data: {
          totals,
          sms_counter_totals,
          sms_counter_data,
          library
        }
      });
    } else {
      // If no methods provided, return raw smsModel data
      const data = await smsModel.find({ library_id: req.params.library_id });

      if (!data.length) {
        return res.status(404).json({ status: false, msg: 'No data found', data });
      }

      return res.status(200).json({
        status: true,
        msg: "ok",
        data
      });
    }
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      Error: err.message
    });
  }
};




const getById = async (req, res) => {
  try {

    const sms = await smsModel.find({ id: req.params.id });
    if (!sms.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: sms[0] });
    }
    return res.status(200).json({ status: true, msg: "ok", data: sms[0] });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const deleted = async (req, res) => {
  try {

    const sms = await smsModel.deleteOne({ id: req.params.id });
    if (!sms) {
      return res.status(404).json({ status: false, msg: 'No data found', data: sms });
    }
    return res.status(200).json({ status: true, msg: "Deleted Successfully.", data: sms });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
module.exports = {
  create,
  update,
  getByLibraryPayMethod,
  getById,
  deleted
}