const express = require('express');
const notificationCtrl = require("../notification/controller");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,notificationCtrl.getNotification)
router.route('/create').post(authMiddleware, notificationCtrl.notificationCreate);
router.route('/update/:id').put(authMiddleware, notificationCtrl.notificationUpdate);
module.exports = router;