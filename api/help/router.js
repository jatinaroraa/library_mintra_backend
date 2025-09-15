const express = require('express');
const helpCtrl = require("../help/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,helpCtrl.gethelp)
router.route('/create').post(authMiddleware, helpCtrl.helpCreate);

module.exports = router;