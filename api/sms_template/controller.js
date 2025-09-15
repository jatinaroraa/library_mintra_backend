

const smsModel = require('./model');
const { smsTempIdAutoI } = require('../../services/autoIUniqId');

const create = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const templates = req.body;

    if (!user_id || !Array.isArray(templates) || templates.length === 0) {
      return res.status(400).json({ status: false, msg: 'Invalid or empty data' });
    }

    const createdTemplates = [];

    for (const template of templates) {
      const { template_name, template_id, message, route, type } = template;

      if (!template_name ||  !message ||  !type) {
        continue; // Skip incomplete records
      }

      const newId = await smsTempIdAutoI();

      const newTemplate = new smsModel({
        id: newId,
        user_id,
        template_name,
        template_id,
        message,
        route,
        type,
      });

      await newTemplate.save();
      createdTemplates.push(newTemplate);
    }

    if (createdTemplates.length === 0) {
      return res.status(400).json({ status: false, msg: 'No valid templates were provided' });
    }

    res.status(200).json({
      status: true,
      msg: 'Templates created successfully',
      data: createdTemplates,
    });
  } catch (err) {
    console.error('Bulk create error:', err.message);
    res.status(500).json({
      status: false,
      msg: 'Something went wrong during bulk creation.',
    });
  }
};



const update = async (req, res) => {
  try {
    const { template_name,template_id,message,route,type } = req.body;

    // Find the record to update
    const record = await smsModel.findOne({ id:req.params.id }); // Match by ID and user_id for security
    if (!record) {
      return res.status(404).json({ status: false, msg: 'Record not found' });
    }

    // Update fields if provided
    record.template_name=template_name,
    record.template_id=template_id,
    record.message=message,
    record.route=route,
    record.type=type,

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
    const sms = await smsModel.find();
    if (!sms.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:sms });
  }
  return res.status(200).json({status:true, msg: "ok", data:sms });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
const getById = async (req, res) => {
  try {

    const sms = await smsModel.find({id:req.params.id});
    if (!sms.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:{} });
  }
  return res.status(200).json({status:true, msg: "ok", data:sms[0] });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
const getByType = async (req, res) => {
  try {

    const sms = await smsModel.find({type:req.params.type});
    
    if (!sms.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:[]});
  }
  return res.status(200).json({status:true, msg: "ok", data:sms });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
const deleted = async (req, res) => {
  try {

    const sms = await smsModel.deleteOne({id:req.params.id});
    if (!sms) {
      return res.status(404).json({status:false, msg: 'No data found',data:sms });
  }
  return res.status(200).json({status:true, msg: "Deleted Successfully.", data:sms });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};
module.exports = {
    create,
    update,
    get,
    getById,
    getByType,
    deleted
}