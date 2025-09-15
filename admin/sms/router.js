// routes/smsRoutes.js
const express = require('express');
const smsCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, smsCtl.smsView);
router.get('/create',userAuth, smsCtl.smsCreateView);

module.exports = router;
