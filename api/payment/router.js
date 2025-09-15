const express = require('express');
const paymentCtl = require("../payment/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,paymentCtl.get);
router.route('/get-by-library-id/:id').get(authMiddleware,paymentCtl.getByLibraryId)
router.route('/get-by-id/:id').get(authMiddleware,paymentCtl.getById)
router.route('/create').post(authMiddleware,paymentCtl.create);
router.route('/verify-payment').post(authMiddleware,paymentCtl.verifyPayment);
router.route('/update/:id').put(authMiddleware,paymentCtl.update);
router.route('/delete/:id').delete(authMiddleware,paymentCtl.deleted);

module.exports = router;