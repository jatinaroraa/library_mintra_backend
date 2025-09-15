// routes/userRoutes.js
const express = require('express');
const dashboardCtl = require('./controller.js');
const authMiddleware = require('../../middleware/authMiddleware.js');
const { userAuth } = require("../middleware/auth.js");

const router = express.Router();
router.get('/',userAuth, dashboardCtl.dashboardView);

module.exports = router;
