

const versionModel = require('./model');
// Create or update a QR code for a library
const createOrUpdate = async (req, res) => {
  try {
    const { app_types,version,app_url} = req.body;

    // Check if all required fields are provided
    if (!app_types || !version) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }

    // Find an existing record by library_id and user_id
    const record = await versionModel.findOne({ id:req.params.id });

    if (record) {
      // If a record exists, update it
      record.app_types = app_types;
      record.version = version; 
      record.app_url = app_url;  
      await record.save(); // Save the updated record
      return res.status(200).json({status: true,msg: 'Updated Successfully',data: record});
    } else {
      // If no record exists, create a new one
      const newRecord = new versionModel({id: 1,app_types,version,app_url});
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
    const versions = await versionModel.find();
    if (!versions.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: versions });
    }
    return res.status(200).json({ status: true, msg: "ok", data: versions });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
const getById = async (req, res) => {
  try {

    const versions = await versionModel.find({ id: req.params.id });
    if (!versions.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: versions[0] });
    }
    return res.status(200).json({ status: true, msg: "ok", data: versions[0] });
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