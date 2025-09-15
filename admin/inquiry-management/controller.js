const inquiryManagementModel = require('../../api/inquiry-management/model');

const inquiryManagementView = async (req, res) => {
  try {
    let inquiryManagement = await inquiryManagementModel.find().sort({ id: -1 }); 
  
   res.render('inquiry-management',{inquiryManagement})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};

module.exports = {
  inquiryManagementView
};
