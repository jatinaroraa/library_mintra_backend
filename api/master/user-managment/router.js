const express = require('express');
const userManagmentCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,userManagmentCtrl.get);
router.route('/get-by-id/:id').get(authMiddleware,userManagmentCtrl.getById)
router.route('/createOrUpdate').post(authMiddleware, userManagmentCtrl.createOrUpdate);
router.route('/delete').delete(authMiddleware, userManagmentCtrl.deleted);

module.exports = router;