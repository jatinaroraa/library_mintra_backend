const express = require('express');
const notificationTokenCtrl = require("../notificationToken/controller");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/').get(authMiddleware,notificationTokenCtrl.getNotificationToken)
router.route('/create').post(authMiddleware, notificationTokenCtrl.notificationTokenCreate);

module.exports = router;