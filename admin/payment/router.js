// routes/paymentRoutes.js
const express = require('express');
const paymentCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, paymentCtl.paymentView);

module.exports = router;
