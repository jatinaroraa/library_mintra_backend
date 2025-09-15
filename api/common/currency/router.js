const express = require('express');
const currencyCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,currencyCtrl.getcurrency)
router.route('/create').post(authMiddleware, currencyCtrl.currencyCreate);

module.exports = router;