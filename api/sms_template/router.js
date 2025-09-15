const express = require('express');
const smsCtl = require("../sms_template/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,smsCtl.get);
router.route('/get-by-id/:id').get(authMiddleware,smsCtl.getById)
router.route('/get-by-type/:type').get(authMiddleware,smsCtl.getByType)
router.route('/create').post(authMiddleware,smsCtl.create);
router.route('/update/:id').put(authMiddleware,smsCtl.update);
router.route('/delete/:id').delete(authMiddleware,smsCtl.deleted);

module.exports = router;