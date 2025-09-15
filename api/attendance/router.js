const express = require('express');
const attendanceCtl = require("../attendance/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,attendanceCtl.get);
router.route('/get/library_id/:library_id').get(authMiddleware,attendanceCtl.getMemberAttendance);
router.route('/get-by-id/:id').get(authMiddleware,attendanceCtl.getById);
router.route('/get-by-library-id/:id').get(authMiddleware,attendanceCtl.getByLibraryId)
router.route('/create').post(authMiddleware,attendanceCtl.create);
router.route('/update/:id').put(authMiddleware,attendanceCtl.update);
router.route('/delete/:id').delete(authMiddleware,attendanceCtl.deleted);

module.exports = router;