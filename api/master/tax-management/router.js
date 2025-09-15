const express = require('express');
const taxManagementCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,taxManagementCtrl.get);
router.route('/get-by-id/:id').get(authMiddleware,taxManagementCtrl.getById)
router.route('/create').post(authMiddleware, taxManagementCtrl.create);
router.route('/update-by-id/:id').put(authMiddleware, taxManagementCtrl.update);
router.route('/delete').delete(authMiddleware, taxManagementCtrl.deleted);

module.exports = router;