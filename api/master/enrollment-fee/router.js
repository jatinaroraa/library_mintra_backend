const express = require('express');
const enrollmentFeeCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,enrollmentFeeCtrl.get)
router.route('/createOrUpdate').post(authMiddleware, enrollmentFeeCtrl.createOrUpdate);

module.exports = router;