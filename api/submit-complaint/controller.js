

const submitComplaintModel = require('./model');
const { submitComplaintIdAutoI } = require('../../services/autoIUniqId');
const { handleFileUpload } = require('../../middleware/express-file-uploder.js');
let directory_path = "/image/complaint";

const submitComplaintCreate = async (req, res) => {

  try {
    let user_id = req.user.id;
    const { library_id, complaint_discription } = req.body;
  
     if (!library_id || !complaint_discription) {
         return res.status(400).json({status:false, msg: 'All fields are required' });
     }
     let fileUrl = req.files?.image
     if (!fileUrl) {
         return res.status(404).json({status:false,msg:'file not found'});
     }
     
     const result = await handleFileUpload(fileUrl, directory_path);
     let fileUpload = `${directory_path}/${result.fileName}`
    const newId = await submitComplaintIdAutoI();
      const data = new submitComplaintModel({id:newId,user_id, library_id,complaint_id:`LMITRA${newId}`, complaint_discription, image:fileUpload });
      await data.save();

      res.status(200).json({status:true, msg: "Created Successfully", data });
  } catch (err) {
      console.error('Error while creating submitComplaint:', err.message);
      res.status(500).json({status:false,msg:"erver error"});
  }
};

  
const getsubmitComplaint = async (req, res) => {
  try {
    let library_id = req.query.library_id;
    let libId;
    if (library_id) {
    libId = { library_id: library_id}
    }
    const submitComplaints = await submitComplaintModel.find({library_id});
    if (!submitComplaints.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:submitComplaints });
  }
  return res.status(200).json({status:true, msg: "ok", data:submitComplaints });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}
};

module.exports = {
    submitComplaintCreate,
    getsubmitComplaint
}