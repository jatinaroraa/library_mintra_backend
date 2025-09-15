const express = require('express');
const quizCtrl = require("../quiz-daily/controller");
const authMiddleware = require('../../middleware/authMiddleware.js');

const router = express.Router();
// Route for getting the daily quiz
router.post('/create-or-update', authMiddleware,quizCtrl.createOrUpdate);
router.get('/daily-quiz', authMiddleware,quizCtrl.getDailyQuiz);
router.post('/answer',authMiddleware, quizCtrl.submitQuizAnswer);
router.get('/get-quiz',authMiddleware, quizCtrl.getQuiz);

module.exports = router;