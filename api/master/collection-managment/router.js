const express = require('express');
const collectionManagmentCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,collectionManagmentCtrl.get)
router.route('/create').post(authMiddleware, collectionManagmentCtrl.create);

module.exports = router;