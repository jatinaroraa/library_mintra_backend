// routes/userRoutes.js
const express = require('express');
const authCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");

const router = express.Router();
router.get('/', authCtl.loginView);
router.post('/login',authCtl.loginUser);
router.get('/singup', authCtl.singupView).post('/singup', authCtl.registerUser);
router.get('/logout',userAuth, authCtl.userLogout);
router.get('/forgot-password', authCtl.forgotPasswordView);
router.get('/404-error', authCtl.pageNotFoundView);
router.get('/500-error', authCtl.pageSomeThigWrongView);
router.get('/blank', authCtl.blankPageView);
router.get('/profile', userAuth, authCtl.getUserProfile);


module.exports = router;
