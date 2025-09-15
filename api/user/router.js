// routes/userRoutes.js
const express = require('express');
const userCtl = require('./controller.js');
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();

router.post('/register', userCtl.registerUser);
router.post('/login', userCtl.loginUser);
router.get('/profile', authMiddleware, userCtl.getUserProfile);
router.get('/verify-email',userCtl.verifyEmail);
router.put('/update', authMiddleware, userCtl.userUpdate);
router.put('/forgetPassword', authMiddleware, userCtl.forgetPassword);
router.delete('/delete', authMiddleware, userCtl.userDelete);
router.get('/dasboard-count', authMiddleware, userCtl.userDasboardCount);

module.exports = router;
