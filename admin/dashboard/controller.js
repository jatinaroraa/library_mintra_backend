// controllers/userController.js
const dashboardView = async (req, res) => {
  try {
    res.render('dashboard')
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: false, msg: 'Something went wrong, please try again.' });
  }
};

module.exports = {
  dashboardView
};
