

const quizModel = require('./model');
const { quizIdAutoI } = require('../../services/autoIUniqId');

const createOrUpdate = async (req, res) => {
  try {
    const user_id = req.user?.id;
    const { id } = req.query;
    const quizData = req.body;
    if (!quizData || quizData.length === 0) {
      return res.status(400).json({ status: false, msg: 'No quiz data provided' });
    }
    let responseData = [];
    for (let i = 0; i < quizData.length; i++) {
      const { question, answer, options } = quizData[i];
      if (!question || !answer || !options) {
        return res.status(400).json({ status: false, msg: 'All fields (question, answer, options) are required for each quiz' });
      }
      if (!Array.isArray(options) || options.length === 0) {
        return res.status(400).json({ status: false, msg: 'Options must be a non-empty array' });
      }
      let existingQuiz;
      if (id) {
        existingQuiz = await quizModel.findOne({ id });
      }

      if (existingQuiz) {
        existingQuiz.answer = answer;
        existingQuiz.options = options;
        // Save the updated quiz
        await existingQuiz.save();
        responseData.push({
          status: true,
          msg: 'Quiz updated successfully',
          data: existingQuiz,
        });
      } else {
        const newId = await quizIdAutoI();
        const newQuiz = new quizModel({
          id: newId,
          user_id,
          question,
          answer,
          options,
        });

        // Save the new quiz
        await newQuiz.save();
        responseData.push({
          status: true,
          msg: 'Quiz created successfully',
          data: newQuiz,
        });
      }
    }

    // Send response after processing all the quizzes
    return res.status(200).json({
      status: true,
      msg: responseData.msg,
      data: responseData, // Send an array of responses for each quiz
    });

  } catch (err) {
    console.error('Error while creating or updating quiz:', err.message);
    return res.status(500).json({
      status: false,
      msg: 'Something went wrong, please try again.',
    });
  }
};



let dailyQuiz = [];  // This will store the daily quiz questions

// Function to fetch 10 random quizzes
async function setDailyQuiz() {
  try {
    // Use MongoDB's aggregate function to get 10 random quiz questions
    dailyQuiz = await quizModel.aggregate([
      { $sample: { size: 10 } } // Randomly selects 10 documents
    ]);

    console.log("Today's 10 Quiz Questions: ", dailyQuiz.map(q => q.question));
  } catch (error) {
    console.error("Error fetching daily quiz:", error);
  }
}

// Function to get today's quiz questions
function getDailyQuiz(req, res) {
  // Check if there are no quiz questions available for today
  if (dailyQuiz.length === 0) {
    return res.status(404).send('No quiz available for today.');
  }
  
  // Return the list of quiz questions
  res.json(dailyQuiz);
}

// Function to submit quiz answers
function submitQuizAnswer(req, res) {
  const answers = req.body.answers; // Expecting an array of answers for each quiz question
  
  // Check if dailyQuiz is empty
  if (dailyQuiz.length === 0) {
    return res.status(404).send('No quiz available today.');
  }

  let results = dailyQuiz.map((quiz, index) => {
    const answer = answers[index];
    const isCorrect = quiz.answer.toLowerCase() === answer.toLowerCase();
    
    return {
      question: quiz.question,
      correct: isCorrect,
      message: isCorrect ? 'Correct answer!' : `Incorrect, the correct answer is ${quiz.answer}.`
    };
  });

  // Return the result for each quiz question
  res.json(results);
}

const getQuiz = async (req, res) => {
  try {
    const data = await quizModel.find()
    if (!data.length) {
      return res.status(404).json({ status: false, msg: 'No data found', data: data });
    }
    return res.status(200).json({ status: true, msg: "ok", data: data });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ status: false, msg: "Something went wrong, please try again.", Error: err.message });
  }
};
module.exports = {
  createOrUpdate,
  setDailyQuiz,
  getDailyQuiz,
  submitQuizAnswer,
  getQuiz
}