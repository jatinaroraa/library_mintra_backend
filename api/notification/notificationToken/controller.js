

const notificationModel = require('./model');
const { notifTokenIdAutoI } = require('../../../services/autoIUniqId');

const notificationTokenCreate = async (req, res) => {
  try {
      const {os_type,os_version,device_name,device_model,token,notification_type } = req.body;
      let user_id = req.user.id;

      if (!user_id ||!os_type||!os_version||!device_name||!device_model||!token||!notification_type) {
        return res.status(400).json({ msg: 'All fields are required' });
    }
      const newId = await notifTokenIdAutoI();
      data = new notificationModel({ id:newId,user_id,os_type,os_version,device_name,device_model,token,notification_type });
      await data.save();
  
      res.status(200).json({ msg: "Created Successfully", data });
    } catch (err) {
        console.error('Error while creating notification:', err.message);
        res.status(500).send('Something went wrong, please try again.');
    }
  };
  
const getNotificationToken = async (req, res) => {
  try {
    const notifications = await notificationModel.find();
    if (!notifications.length) {
      return res.status(404).json({status:false, msg: 'No data found',data:notifications });
  }
  return res.status(200).json({status:true, msg: "ok", data:notifications });
} catch (err) {
  console.error(err.message);
  return res.status(500).json({status:false, msg: "Something went wrong, please try again.",Error:err.message });
}

};

module.exports = {
    notificationTokenCreate,
    getNotificationToken
}