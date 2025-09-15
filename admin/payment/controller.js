const paymentModel = require('../../api/payment/model');

const paymentView = async (req, res) => {
  try {
    let payment = await paymentModel.find().sort({ id: -1 });
   res.render('payment',{payment})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};

module.exports = {
  paymentView
};
