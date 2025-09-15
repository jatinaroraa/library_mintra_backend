const express = require('express');
const seatCtrl = require("../seat/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get-seat').post(authMiddleware,seatCtrl.getSet);
router.route('/get-manage-seat').get(authMiddleware,seatCtrl.getManageSeat);
router.route('/create').post(authMiddleware, seatCtrl.create);
router.route('/delete').delete(authMiddleware, seatCtrl.deleted);
module.exports = router;