const express = require('express');
const inquiryCtl = require("./controller.js");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get-form').get(inquiryCtl.getForm)
router.route('/create-form').post(inquiryCtl.createForm);
router.route('/get').get(authMiddleware,inquiryCtl.get);
router.route('/get-today-follow-up/library_id/:library_id').get(authMiddleware,inquiryCtl.getTodatFollowUp);
router.route('/get-by-id/:id').get(authMiddleware,inquiryCtl.getById);
router.route('/create').post(authMiddleware,inquiryCtl.create);
router.route('/create-fllow-up').post(authMiddleware,inquiryCtl.createFollowUp);
router.route('/update/:id').put(authMiddleware,inquiryCtl.update);
router.route('/delete/:id').delete(authMiddleware,inquiryCtl.deleted);

module.exports = router;