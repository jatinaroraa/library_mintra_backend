

const manageNoticeModel = require('./model');
const { manageNoticeIdAutoI } = require('../../../services/autoIUniqId');
const moment = require('moment');

const create = async (req, res) => {

  try {
    let user_id = req.user.id;
    const { library_id, notice_name,message,start_date,end_date } = req.body;

    const newId = await manageNoticeIdAutoI();
    if (!library_id || !notice_name ||!message ||!start_date||!end_date) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }

    const data = new manageNoticeModel({ id: newId,user_id, library_id, notice_name,message,start_date,end_date });
    await data.save();

    res.status(200).json({ status: true, msg: "Created Successfully", data });
  } catch (err) {
    console.error('Error while creating', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
const update = async (req, res) => {
  try {
    const { id } = req.params; // Assuming the `id` is passed as a URL parameter
    const { notice_name, message, start_date, end_date } = req.body;

 

    // Find and update the document by ID
    const updatedData = await manageNoticeModel.findOneAndUpdate(
      { id: id },
      { $set: {notice_name, message, start_date, end_date} }, 
      { new: true } // Return the updated document and run schema validators
    );

    if (!updatedData) {
      return res.status(404).json({ status: false, msg: 'Notice not found' });
    }

    res.status(200).json({ status: true, msg: "Updated Successfully", data: updatedData });
  } catch (err) {
    console.error('Error while updating:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};


const get = async (req, res) => {
  try {
    let library_id = req.query.library_id;
    let libId;
    if (library_id) {
    libId = { library_id: library_id}
    }
    const data = await manageNoticeModel.find({library_id});
    if (!data.length) {
      return res.status(404).json({ status: false, msg: 'No data found' });
    }

    return res.status(200).json({ status: true, msg: "ok", data });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }

};
const getById = async (req, res) => {
  try {
    let id = req.params.id;

    const data = await manageNoticeModel.find({id});
    if (!data.length) {
      return res.status(404).json({ status: false, msg: 'No data found' });
    }

    return res.status(200).json({ status: true, msg: "ok", data:data[0] });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }

};
const deleted = async (req, res) => {
  try {
    const id = req.query.id;

    // Determine deletion criteria
    const criteria = id ? { id: id } : {};

    // Perform deletion
    const data = await manageNoticeModel.deleteMany({id:id});

    if (data.deletedCount === 0) {
      return res.status(404).json({ status: false, msg: 'No records found to delete' });
    }

    return res.status(200).json({
      status: true,
      msg: id ? 'Record deleted successfully' : 'All records deleted successfully',
      data
    });
  } catch (err) {
    console.error('Error while deleting:', err.message);
    return res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
module.exports = {
  create,
  get,
  getById,
  update,
  deleted
}