const quizDailyModel = require("../../api/quiz-daily/model");
const { quizIdAutoI } = require("../../services/autoIUniqId");

const quizDailyView = async (req, res) => {
  try {
    let quizDaily = await quizDailyModel.find().sort({ id: -1 });
    let message = "";
    if (req.session?.message) {
      message = req.session.message;
      delete req.session.message;
    }

    return res.render("quiz-daily", { quizDaily, message });
  } catch (err) {
    console.error(err.message);
    return res.redirect("/admin/500-error");
  }
};

const createView = async (req, res) => {
  try {
    let message = "";
    if (req.session?.message) {
      message = req.session.message;
      delete req.session.message;
    }
    return res.render("quiz-daily/create", { message });
  } catch (err) {
    console.error(err.message);
    return res.redirect("/admin/500-error");
  }
};

const create = async (req, res) => {
  try {
    const user_id = req.user.userData.id;
    const { question, options, answer } = req.body;
    const newId = await quizIdAutoI();

    const quizData = {
      id: newId,
      user_id,
      question,
      options,
      answer: options[answer], // Get the correct answer from index
    };

    // Save quiz to database
    const newQuiz = new quizDailyModel(quizData);
    await newQuiz.save();

    // Store success message in session
    req.session.message = {
      type: "success",
      heading: "Daily Quiz",
      title: "Created successfully.",
    };

    return res.redirect("/admin/quiz");
  } catch (err) {
    console.error(err.message);

    // Store error message in session
    req.session.message = {
      type: "error",
      heading: "Error",
      title: "Something went wrong. Please try again.",
    };

    return res.redirect("/admin/quiz/create");
  }
};
const deleteQuiz = async (req, res) => {
  try {
    const id = req.params.id; // Get quiz ID from URL
    const deletedData = await quizDailyModel.findOneAndDelete({ id: id });
    if (!deletedData) {
      req.session.message = {
        type: "error",
        heading: "Delete Quiz",
        title: "Quiz not found or unauthorized.",
      };
      return res.redirect("/admin/quiz");
    }

    req.session.message = {
      type: "success",
      heading: "Delete Quiz",
      title: "Quiz deleted successfully.",
    };

    return res.redirect("/admin/quiz");
  } catch (err) {
    console.error("Delete Error:", err.message);

    req.session.message = {
      type: "error",
      heading: "Error",
      title: "Something went wrong. Please try again.",
    };

    return res.redirect("/admin/quiz");
  }
};

module.exports = {
  quizDailyView,
  createView,
  create,
  deleteQuiz,
};
