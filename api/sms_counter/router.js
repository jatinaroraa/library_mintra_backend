const express = require('express');
const smsCtl = require("../sms_counter/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get-by-library_id/:library_id').post(authMiddleware,smsCtl.getByLibraryPayMethod);
router.route('/get-by-id/:id').get(authMiddleware,smsCtl.getById)
router.route('/create').post(authMiddleware,smsCtl.create);
router.route('/update/:id').put(authMiddleware,smsCtl.update);
router.route('/delete/:id').delete(authMiddleware,smsCtl.deleted);

module.exports = router;