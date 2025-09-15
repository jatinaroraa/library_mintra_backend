// routes/attendanceRoutes.js
const express = require('express');
const attendanceCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, attendanceCtl.attendanceView);

module.exports = router;
