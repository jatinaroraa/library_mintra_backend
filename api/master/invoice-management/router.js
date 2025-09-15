const express = require('express');
const invoiceManagementCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get-by-library-id/:id/deleted/:deleted').get(authMiddleware,invoiceManagementCtrl.getByLibraryId)
router.route('/create').post(authMiddleware, invoiceManagementCtrl.create);
router.route('/deleted/:id').delete(authMiddleware, invoiceManagementCtrl.deleted);
module.exports = router;