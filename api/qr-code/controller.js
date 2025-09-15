

const qrCodeModel = require('./model');
const addLibraryModel = require('../add-library/model');
const { qrCodeIdAutoI } = require('../../services/autoIUniqId');
const QRCode = require('qrcode');

// Create or update a QR code for a library
const createOrUpdate = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { library_id } = req.body;

    // Check if all required fields are provided
    if (!user_id || !library_id) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }

    // Find an existing record by library_id and user_id
    const record = await qrCodeModel.findOne({ library_id });
    const data = await addLibraryModel.findOne({ library_id });       
    // Generate the QR code dynamically
    const qrCodeData = `Library ID: ${library_id}`;
    const qrCodeImage = await QRCode.toDataURL(qrCodeData); // Generate QR code as Base64

    if (record) {
      // If a record exists, update it
      record.qr_code = qrCodeImage; // Update QR code
      await record.save(); // Save the updated record
      return res.status(200).json({
        status: true,
        msg: 'Updated Successfully',
        library_name:data.organisation_name,data: record,
      });
    } else {
      // If no record exists, create a new one
      const newId = await qrCodeIdAutoI(); // Generate a new ID
      const newRecord = new qrCodeModel({
        id: newId,
        user_id,
        library_id,
        qr_code: qrCodeImage, // Save the Base64 QR code to the database
      });

      await newRecord.save(); // Save the new record
      return res.status(200).json({
        status: true,
        msg: 'Created Successfully',
        data: newRecord,
      });
    }
  } catch (err) {
    console.error('Error while processing request:', err.message);
    res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
    });
  }
};



const get = async (req, res) => {
  try {
    let user_id = req.user.id;
    let library_id = req.query.library_id;
    const qrCodes = await qrCodeModel.find({ library_id });
    if (!qrCodes.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: qrCodes });
    }
    return res.status(200).json({ status: true, msg: "ok", data: qrCodes });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const getById = async (req, res) => {
  try {

    const qrCodes = await qrCodeModel.find({ id: req.params.id });
    if (!qrCodes.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: qrCodes[0] });
    }
    return res.status(200).json({ status: true, msg: "ok", data: qrCodes[0] });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};

module.exports = {
  createOrUpdate,
  get,
  getById
}