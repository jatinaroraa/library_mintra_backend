const express = require('express');
const qrCodeCtl = require("../qr-code/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,qrCodeCtl.get);
router.route('/get-by-id/:id').get(authMiddleware,qrCodeCtl.getById)
router.route('/createOrUpdate').post(authMiddleware,qrCodeCtl.createOrUpdate);

module.exports = router;