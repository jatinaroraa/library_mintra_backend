const express = require('express');
const planManagementCtrl = require("./controller.js");
const authMiddleware = require('../../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,planManagementCtrl.getByLibraryId);
router.route('/get-by-id/:id').get(authMiddleware,planManagementCtrl.getById)
router.route('/create').post(authMiddleware, planManagementCtrl.create);
router.route('/update-by-id/:id').put(authMiddleware, planManagementCtrl.update);
router.route('/delete').delete(authMiddleware, planManagementCtrl.deleted);

module.exports = router;