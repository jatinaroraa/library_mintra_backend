// routes/userRoutes.js
const express = require('express');
const qrCodeCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, qrCodeCtl.qrCodeView);

module.exports = router;
