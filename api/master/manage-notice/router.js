const express = require('express');
const manageNoticeCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,manageNoticeCtrl.get);
router.route('/get-by-id/:id').get(authMiddleware,manageNoticeCtrl.getById)
router.route('/create').post(authMiddleware, manageNoticeCtrl.create);
router.route('/update-by-id/:id').put(authMiddleware, manageNoticeCtrl.update);
router.route('/delete').delete(authMiddleware, manageNoticeCtrl.deleted);

module.exports = router;