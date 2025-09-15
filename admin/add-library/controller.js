const libraryModel = require('../../api/add-library/model');

const libraryView = async (req, res) => {
  try {
    let library = await libraryModel.find().sort({ id: -1 });
 
   res.render('add-library',{library})
  } catch (err) {
    console.error(err.message);
    res.redirect('/admin/500-error')
  }
};

module.exports = {
  libraryView
};
