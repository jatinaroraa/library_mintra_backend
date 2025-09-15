// routes/inquiryManagementRoutes.js
const express = require('express');
const inquiryManagementCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, inquiryManagementCtl.inquiryManagementView);

module.exports = router;
