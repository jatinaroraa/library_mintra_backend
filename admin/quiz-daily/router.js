// routes/quizDailyRoutes.js
const express = require('express');
const quizDailyCtl = require('./controller.js');
const { userAuth } = require("../middleware/auth.js");


const router = express.Router();
router.get('/',userAuth, quizDailyCtl.quizDailyView);
router.get('/create', userAuth, quizDailyCtl.createView)
router.post('/create', userAuth, quizDailyCtl.create);
router.delete('/delete/:id', userAuth, quizDailyCtl.deleteQuiz);
module.exports = router;
