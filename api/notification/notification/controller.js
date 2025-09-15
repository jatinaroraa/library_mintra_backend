

const notificationModel = require('./model');
const { notifIdAutoI } = require('../../../services/autoIUniqId');

const notificationCreate = async (req, res) => {
  try {
    const { title, message,library_id } = req.body;
    let user_id = req.user.id;
    if (!user_id || !title || !message) {
        return res.status(400).json({ msg: 'All fields are required' });
    }
    const newId = await notifIdAutoI();
      const data = new notificationModel({id:newId, user_id, title, message ,library_id});
      await data.save();

      res.status(200).json({ msg: "Created Successfully", data });
  } catch (err) {
      console.error('Error while creating notification:', err.message);
      res.status(500).send('Something went wrong, please try again.');
  }
};
const notificationUpdate = async (req, res) => {
  try {
    const { title, message,library_id,isActiveAt } = req.body;
console.log(req.body,req.params.id);

    const existingNotification = await notificationModel.findOne({ id:req.params.id,library_id });

    if (!existingNotification) {
      return res.status(404).json({ msg: "Notification not found" });
    }

    // Update fields
    existingNotification.isActiveAt = isActiveAt?false:true;
    existingNotification.status = isActiveAt?"INACTIVE":"ACTIVE";

    await existingNotification.save();

    res.status(200).json({ msg: "Updated successfully", data: existingNotification });

  } catch (err) {
    console.error('Error while updating notification:', err.message);
    res.status(500).send('Something went wrong, please try again.');
  }
};

  
const getNotification = async (req, res) => {
  try {
    const notifications = await notificationModel.find({isActiveAt:true}).sort({ id: -1 });

    const count = notifications.length;

    if (!count) {
      return res.status(404).json({
        status: false,
        msg: 'No data found',
        data: [],
        count: 0,
      });
    }

    return res.status(200).json({
      status: true,
      msg: "ok",
      data: notifications,
      count: count,
    });

  } catch (err) {
    console.error("Error in getNotification:", err.message);
    return res.status(500).json({
      status: false,
      msg: "Something went wrong, please try again.",
      error: err.message,
    });
  }
};


module.exports = {
    notificationCreate,
    getNotification,
    notificationUpdate
}