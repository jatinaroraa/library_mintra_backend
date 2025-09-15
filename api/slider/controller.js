

const sliderModel = require('./model');
const { sliderIdAutoI } = require('../../services/autoIUniqId');
const { handleFileUpload } = require('../../middleware/express-file-uploder.js');
let directory_path = "/image/slider";

const create = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { library_id, name, heading } = req.body;

    // Check if all fields are provided
    if (!user_id || !name || !library_id) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }
    const newId = await sliderIdAutoI();
    // Handle single image upload
    let fileUpload;
    const fileUrl = req.files?.image;
    if (!fileUrl) {
      return res.status(404).json({ status: false, msg: 'file not found' });
    }
    if (fileUrl) {
      const result = await handleFileUpload(fileUrl, directory_path);
      fileUpload = `${directory_path}/${result.fileName}`;
    }
    const data = new sliderModel({ id: newId, user_id, library_id, name, heading, image: fileUpload });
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
const updateCustomCheck = async (req, res) => {
  try {
    const library_id = req.params?.id;
    let { type_custom,isActiveAt } = req.body
    // Find the existing slider by id
    const existing = await sliderModel.findOne({ library_id });

    if (!existing) {
      return res.status(404).json({ status: false, msg: 'Slider not found' });
    }

    // Update other fields
    existing.type_custom = type_custom;
    existing.isActiveAt = isActiveAt;
    // Save the updated document
    await existing.save();
    res.status(200).json({ status: true, msg: 'Updated Successfully', data: existing, });
  } catch (err) {
    console.error('❌ Error while updating slider:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
const update = async (req, res) => {
  try {
    const id = req.params?.id;
    const { library_id, isActiveAt, name, heading } = req.body;

    // Find the existing slider by id
    const existing = await sliderModel.findOne({ id });

    if (!existing) {
      return res.status(404).json({ status: false, msg: 'Slider not found' });
    }

    // Handle optional image update
    const fileUrl = req.files?.image;
    if (fileUrl) {
      const result = await handleFileUpload(fileUrl, directory_path);
      existing.image = `${directory_path}/${result.fileName}`;
    }

    // Update other fields
    existing.name = name;
    existing.heading = heading;
    // Save the updated document
    await existing.save();

    res.status(200).json({
      status: true,
      msg: 'Updated Successfully',
      data: existing,
    });
  } catch (err) {
    console.error('❌ Error while updating slider:', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};

const get = async (req, res) => {
  try {
    let user_id = req.user.id;
    let library_id = req.query.library_id;
    const sliders = await sliderModel.find({ library_id });
    if (!sliders.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: sliders });
    }
    return res.status(200).json({ status: true, msg: "ok", data: sliders });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const getById = async (req, res) => {
  try {

    const sliders = await sliderModel.find({ id: req.params.id });
    if (!sliders.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: sliders[0] });
    }
    return res.status(200).json({ status: true, msg: "ok", data: sliders[0] });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const deleted = async (req, res) => {
  try {

    const sliders = await sliderModel.find({ id: req.params.id });
    if (!sliders.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: sliders[0] });
    }
    const deleted = await sliderModel.deleteOne({ id: req.params.id });
    return res.status(200).json({ status: true, msg: "ok", data: sliders[0] });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
module.exports = {
  create,
  get, getById,
  update, deleted,
  updateCustomCheck
}