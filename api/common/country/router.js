const express = require('express');
const countryCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,countryCtrl.getcountry)
router.route('/create').post(authMiddleware, countryCtrl.countryCreate);

module.exports = router;