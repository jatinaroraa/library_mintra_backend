const express = require('express');
const sliderCtl = require("../slider/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,sliderCtl.get);
router.route('/get-by-id/:id').get(authMiddleware,sliderCtl.getById)
router.route('/create').post(authMiddleware,sliderCtl.create);
router.route('/update/:id').put(authMiddleware,sliderCtl.update);
router.route('/update-custom-check/:id').put(authMiddleware,sliderCtl.updateCustomCheck);
router.route('/delete/:id').delete(authMiddleware,sliderCtl.deleted);

module.exports = router;