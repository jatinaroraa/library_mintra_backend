const express = require('express');
const addExpenseCtl = require("../add-expense/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
router.route('/get').get(authMiddleware,addExpenseCtl.get);
router.route('/get-by-id/:id').get(authMiddleware,addExpenseCtl.getById)
router.route('/create').post(authMiddleware,addExpenseCtl.create);
router.route('/update/:id').put(authMiddleware,addExpenseCtl.update);
router.route('/delete/:id').delete(authMiddleware,addExpenseCtl.deleted);
router.route('/get-collection-loass/:id/profit-loss/:profitLoss').get(authMiddleware,addExpenseCtl.getCollectionLoss);
module.exports = router;