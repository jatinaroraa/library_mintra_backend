// routes/userRoutes.js
const express = require('express');
const userCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, userCtl.userView);

module.exports = router;
