

const collectionManagmentModel = require('./model');
const { collectionManagmentIdAutoI } = require('../../../services/autoIUniqId');

const create = async (req, res) => {
  try {
    let user_id = req.user.id;
    const { library_id, enrollment_fess } = req.body;

    const newId = await collectionManagmentIdAutoI();
    if (!library_id || !enrollment_fess) {
      return res.status(400).json({ status: false, msg: 'All fields are required' });
    }
    const data = new collectionManagmentModel({ id: newId,user_id, library_id, enrollment_fess });
    await data.save();

    res.status(200).json({ status: true, msg: "Created Successfully", data });
  } catch (err) {
    console.error('Error while creating countries:', err.message);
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
    const data = await collectionManagmentModel.find({library_id});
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
  create,
  get
}