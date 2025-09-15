const express = require('express');
const versionCtl = require("../version/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,versionCtl.get);
router.route('/get-by-id/:id').get(authMiddleware,versionCtl.getById)
router.route('/createOrUpdate/version-id/:id').post(authMiddleware,versionCtl.createOrUpdate);

module.exports = router;