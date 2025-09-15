const express = require('express');
const submitComplaintCtrl = require("../submit-complaint/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,submitComplaintCtrl.getsubmitComplaint)
router.route('/create').post(authMiddleware, submitComplaintCtrl.submitComplaintCreate);

module.exports = router;