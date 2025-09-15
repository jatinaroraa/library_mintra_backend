// routes/submitComplaintRoutes.js
const express = require('express');
const submitComplaintCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, submitComplaintCtl.submitComplaintView);

module.exports = router;
