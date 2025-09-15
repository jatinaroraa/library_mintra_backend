

const inquiryFormModel = require('./form-model');
const inquiryModel = require('./model');
const libraryModel = require('../add-library/model');
const { inquiryIdAutoI, followUpIdAutoI } = require('../../services/autoIUniqId');

const createForm = async (req, res) => {
  try {
    const { name, email, message, number } = req.body;

    // Check if all fields are provided
    if (!name || !email || !message || !number) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }

    // Email validation (basic regex for email format)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ status: false, msg: 'Invalid email format' });
    }

    // Phone number validation (ensure it's a valid number and has at least 10 digits)
    const numberRegex = /^[0-9]{10,15}$/; // Customize the length as needed (e.g., 10-15 digits)
    if (!numberRegex.test(number)) {
      return res.status(400).json({ status: false, msg: 'Invalid phone number format' });
    }

    // Convert number to an integer (if needed) and validate other fields
    const parsedNumber = parseInt(number);
    if (isNaN(parsedNumber)) {
      return res.status(400).json({ status: false, msg: 'Invalid number' });
    }

    const data = new inquiryFormModel({ name, email, message, number: parsedNumber });
    await data.save();

    return res.redirect('/');
  } catch (err) {
    console.error('Error while creating inquiry:', err.message);
    res.status(500).json({ status: false, msg: "Server error" });
  }
};

const getForm = async (req, res) => {
  try {

    const inquirys = await inquiryFormModel.find();
    if (!inquirys.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: inquirys });
    }
    return res.status(200).json({ status: true, msg: "ok", data: inquirys });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const create = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { library_id, member_id, date, name, number, address, plan_id, plan, plan_amount, follow_up, discription } = req.body;

    // Check if all fields are provided
    if (!name || !number || !library_id) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }
    let newId = await inquiryIdAutoI();
    const data = new inquiryModel({ id: newId, library_id, member_id, user_id, date, name, number, address, plan_id, plan, plan_amount, follow_up, discription });
    await data.save();

    res.status(200).json({
      status: true,
      msg: "Created Successfully",
      data,
    });
  } catch (err) {
    console.error('Error while creating seat:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};

const createFollowUp = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { library_id, inquiry_id, plan_id, plan, plan_amount, member_id, name,
      number, address, date, follow_date, description } = req.body;

    if (!follow_date || !library_id) {
      return res.status(400).json({
        status: false,
        msg: 'follow_date and library_id are required',
      });
    }
    let newId = await inquiryIdAutoI();
    const today = new Date().toISOString().split('T')[0];
    const followUpDate = date || today;

    // Build query to find existing inquiry
    const query = plan_id
      ? { plan_id, library_id }
      : { id: inquiry_id, library_id };

    // Try to find the inquiry
    let inquiry = await inquiryModel.findOne(query);

    // Create follow-up data
    const followUpData = {
      inquiry_id: inquiry_id || null,
      date: followUpDate,
      follow_date,
      description: description || '',
      updatedAt: new Date(),
    };

    if (!inquiry) {
      // Create new inquiry with first follow-up
      const newInquiry = new inquiryModel({
        id: newId,
        user_id,
        member_id,
        name,
        number,
        address,
        plan_amount,
        follow_up: follow_date,
        discription: description,
        plan: plan,
        plan_id: plan_id,
        library_id,
        date: followUpDate,
        add_follow_up: [followUpData],
      });

      inquiry = await newInquiry.save();
    } else {
      // Add follow-up to existing inquiry
      inquiry.add_follow_up.push(followUpData);
      inquiry.date = followUpDate;
      inquiry.updatedAt = new Date();
      await inquiry.save();
    }

    return res.status(200).json({
      status: true,
      msg: 'Follow-up added successfully',
      data: inquiry,
    });
  } catch (err) {
    console.error('Error while creating follow-up:', err.message);
    return res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
    });
  }
};



const update = async (req, res) => {
  try {
    const { date, name, number, address, plan_id, plan, plan_amount, follow_up, discription } = req.body;

    // Find the inquiry by ID from request params
    const inquiry = await inquiryModel.findOne({ id: req.params.id });

    // If inquiry is not found, return a 404 error
    if (!inquiry) {
      return res.status(404).json({ status: false, msg: 'Inquiry not found.' });
    }

    // Update the fields if they are provided, otherwise retain existing values
    inquiry.date = date || inquiry.date;
    inquiry.name = name || inquiry.name;
    inquiry.number = number || inquiry.number;
    inquiry.address = address || inquiry.address;
    inquiry.plan_id = plan_id || inquiry.plan_id;
    inquiry.plan = plan || inquiry.plan;
    inquiry.plan_amount = plan_amount || inquiry.plan_amount;
    inquiry.follow_up = follow_up || inquiry.follow_up;
    inquiry.discription = discription || inquiry.discription;

    // Save the updated document to the database
    await inquiry.save();

    // Send success response with updated inquiry data
    res.status(200).json({
      status: true,
      msg: 'Updated Successfully.',
      data: inquiry,
    });
  } catch (err) {
    // Log the error and send a 500 response
    console.error('Error while updating inquiry:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};


const get = async (req, res) => {
  try {
    let user_id = req.user.id;
    let library_id = req.query.library_id;
    const inquirys = await inquiryModel.find({ library_id });
    if (!inquirys.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: inquirys });
    }
    return res.status(200).json({ status: true, msg: "ok", data: inquirys });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const getById = async (req, res) => {
  try {

    const inquirys = await inquiryModel.findOne({ id: req.params.id });

     const library = await libraryModel.findOne({ library_id: inquirys.library_id });
    if (!inquirys) {
      return res.status(404).json({ status: false, msg: 'No data found', data: {} });
    }
    return res.status(200).json({ status: true, msg: "ok", data: inquirys,library });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const getTodatFollowUp = async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const endOfToday = new Date(today.setHours(23, 59, 59, 999));

    const inquirys = await inquiryModel.find({
      library_id: req.params.library_id,
      createdAt: {
        $gte: startOfToday.toISOString(),
        $lte: endOfToday.toISOString()
      }
    });
    // const inquirys = await inquiryModel.find({id:req.params.id});
    if (!inquirys.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: inquirys || [] });
    }
    return res.status(200).json({ status: true, msg: "ok", data: inquirys });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const deleted = async (req, res) => {
  try {

    const inquirys = await inquiryModel.deleteOne({ id: req.params.id });
    if (!inquirys) {
      return res.status(404).json({ status: false, msg: 'No data found', data: inquirys });
    }
    return res.status(200).json({ status: true, msg: "Deleted Successfully.", data: inquirys });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
module.exports = {
  createForm,
  getForm,
  get, getById,
  create,
  createFollowUp,
  update,
  deleted,
  getTodatFollowUp
}