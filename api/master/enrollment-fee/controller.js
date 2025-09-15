

const enrollmentFeeModel = require('./model');
const { enrollmentFeeIdAutoI } = require('../../../services/autoIUniqId');

const createOrUpdate = async (req, res) => {
  try {
    let user_id = req.user.id;
    const { library_id, enrollment_fess } = req.body;

    if (!library_id || !enrollment_fess) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }

    // Check if enrollment_fess already exists for the library_id
    const existingEntry = await enrollmentFeeModel.findOne({ library_id });

    if (existingEntry) {
      // Update the existing entry
      existingEntry.user_id = user_id;
      existingEntry.enrollment_fess = enrollment_fess;
      await existingEntry.save();

      return res.status(200).json({
        status: true,
        msg: 'Updated Successfully',
        data: existingEntry
      });
    } else {
      // Create a new entry
      const newId = await enrollmentFeeIdAutoI();
      const newEntry = new enrollmentFeeModel({id: newId,user_id,library_id, enrollment_fess
      });
      await newEntry.save();

      return res.status(200).json({
        status: true,
        msg: 'Created Successfully',
        data: newEntry
      });
    }
  } catch (err) {
    console.error('Error while creating or updating:', err.message);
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
    const data = await enrollmentFeeModel.find({library_id});
    if (!data.length) {
      return res.status(404).json({ status: false, msg: 'No data found' });
    }

    return res.status(200).json({ status: true, msg: "ok", data });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }

};

module.exports = {
  createOrUpdate,
  get
}