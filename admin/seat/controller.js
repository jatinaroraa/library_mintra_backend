const seatModel = require('../../api/seat/model');

const seatView = async (req, res) => {
  try {
    let seat = await seatModel.find().sort({ id: -1 }); 
   res.render('seat',{seat})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};

module.exports = {
  seatView
};
