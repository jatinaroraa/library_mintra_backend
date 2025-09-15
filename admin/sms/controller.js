const smsModel = require('../../api/sms_counter/model');

const smsView = async (req, res) => {
  try {
    let sms = await smsModel.find().sort({ id: -1 }); 
   res.render('sms',{sms})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};
const smsCreateView = async (req, res) => {
  try {
    let sms = await smsModel.find() 
   res.render('sms/create',{sms})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};
module.exports = {
  smsView,
  smsCreateView
};
