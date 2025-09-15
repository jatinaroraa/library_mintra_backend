

const taxManagementModel = require('./model');
const { taxManagementIdAutoI } = require('../../../services/autoIUniqId');

const create = async (req, res) => {

  try {
    let user_id = req.user.id;
    const { library_id,tax_name, tax_persentage } = req.body;

    const newId = await taxManagementIdAutoI();
    if (!library_id || !tax_name ||!tax_persentage) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }
    const data = new taxManagementModel({ id: newId,user_id, library_id, tax_name, tax_persentage });
    await data.save();

    res.status(200).json({ status: true, msg: "Created Successfully", data });
  } catch (err) {
    console.error('Error while creating', err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
const update = async (req, res) => {
  try {
    const id = req.params.id; // Get the id from the URL parameters
    const { library_id, tax_name, tax_persentage } = req.body; // Extract values from request body

    // Find the document by id and update the specified fields
    const updatedData = await taxManagementModel.findOneAndUpdate(
      { id: id }, 
      {
        $set: {
          tax_name,
          tax_persentage,
        },
      },
      { new: true } // Return the updated document
    );

    if (!updatedData) {
      return res.status(404).json({ status: false, msg: 'Data not found' });
    }

    return res.status(200).json({
      status: true,
      msg: 'Updated Successfully',
      data: updatedData,
    });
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
    const data = await taxManagementModel.find({library_id});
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

    const data = await taxManagementModel.find({id});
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
    const tax_id = req.query.tax_id;

    // Determine deletion criteria
    const criteria = tax_id ? { id: tax_id } : {};

    // Perform deletion
    const data = await taxManagementModel.deleteMany({id:tax_id});

    if (data.deletedCount === 0) {
      return res.status(404).json({ status: false, msg: 'No records found to delete' });
    }

    return res.status(200).json({
      status: true,
      msg: tax_id ? 'Record deleted successfully' : 'All records deleted successfully',
      data
    });
  } catch (err) {
    console.error('Error while deleting:', err.message);
    return res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};
module.exports = {
  create,
  update,
  get,getById,
  deleted
}