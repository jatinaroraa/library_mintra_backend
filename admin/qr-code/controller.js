const qrCodeModel = require('../../api/qr-code/model');

const qrCodeView = async (req, res) => {
  try {
    let qrCode = await qrCodeModel.find().sort({ id: -1 });
    
   res.render('qr-code',{qrCode})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};

module.exports = {
  qrCodeView
};
