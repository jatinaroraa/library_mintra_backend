const submitComplaintModel = require('../../api/submit-complaint/model');

const submitComplaintView = async (req, res) => {
  try {
    let submitComplaint = await submitComplaintModel.find().sort({ id: -1 }); 
   res.render('submit-complaint',{submitComplaint})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};

module.exports = {
  submitComplaintView
};
