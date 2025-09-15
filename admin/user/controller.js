const userModel = require('../../api/user/model');

const userView = async (req, res) => {
  try {
    let user = await userModel.find().sort({ id: -1 }); 
   res.render('user',{user})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};

module.exports = {
  userView
};
