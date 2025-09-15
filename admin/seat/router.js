// routes/seatRoutes.js
const express = require('express');
const seatCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, seatCtl.seatView);

module.exports = router;
