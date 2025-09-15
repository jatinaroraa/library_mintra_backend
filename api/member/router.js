const express = require('express');
const memberCtrl = require("../member/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();

//admin api  routes
router.route('/get-allow-member-id').get(authMiddleware,memberCtrl.getAllowMember);
router.route('/get-live-member').post(authMiddleware,memberCtrl.getLiveMember);
router.route('/get-by-id/:id/plan/:plan').get(authMiddleware,memberCtrl.getById);
router.route('/get-by-inovoice-id/:id/payment_id/:payment_id').get(authMiddleware,memberCtrl.getIvvoiceByPaymentId);
router.route('/create').post(authMiddleware, memberCtrl.create);
router.route('/renewal-create').post(authMiddleware, memberCtrl.renewalCreate);
router.route('/update-by-id/:id').put(authMiddleware, memberCtrl.updateById);
router.route('/add-gift-day-by-id/:id').post(authMiddleware, memberCtrl.updateGiftDayById);
router.route('/add-pay').post(authMiddleware, memberCtrl.addPay);
router.route('/get-add-pay-by-id').get(authMiddleware, memberCtrl.addPayById);
router.route('/get-add-pay/member_id/:member_id/library_id/:library_id').get(authMiddleware, memberCtrl.addPayGet);
router.route('/add-pay-update/:id').put(authMiddleware, memberCtrl.addPayUpdate);
router.route('/add-pay-delete-id/:id').delete(authMiddleware, memberCtrl.addPayDelete);
router.route('/block-membeer-id/:id/status/:status').put(authMiddleware, memberCtrl.blockMember);
router.route('/delete-membeer-id/:id').delete(authMiddleware, memberCtrl.deleted);

//member user api routes  
router.post('/login', memberCtrl.loginMember);
router.get('/get-by-email-number/:email_number', memberCtrl.getByEmailNumber);
router.get('/profile', authMiddleware, memberCtrl.getMemberProfile);
router.get('/get-plan',authMiddleware,memberCtrl.getPlanMember);
router.put('/forgetPassword', authMiddleware, memberCtrl.forgetPasswordMember);
router.post('/sos-send',authMiddleware,memberCtrl.sosSendMember);


module.exports = router;
