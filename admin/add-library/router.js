// routes/userRoutes.js
const express = require('express');
const libraryCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, libraryCtl.libraryView);

module.exports = router;
