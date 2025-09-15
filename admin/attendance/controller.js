const attendanceModel = require('../../api/attendance/model');

const attendanceView = async (req, res) => {
  try {
    let attendance = await attendanceModel.find().sort({ id: -1 }); 
   res.render('attendance',{attendance})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};

module.exports = {
  attendanceView
};
