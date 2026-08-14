const router = require("express").Router();
const Question = require("../models/Question");
const Result = require("../models/Result");
const auth = require("../middleware/authMiddleware");

router.get("/questions", auth, async (req, res) => {
  if (req.user.quizCompleted)
    return res.status(403).json({ message: "Quiz already completed" });

  req.user.quizStarted = true;
  await req.user.save();

  // Never send correctAnswer to the student.
  const questions = await Question.find({}, { correctAnswer: 0 }).lean();
  res.json(questions);
});

router.get("/status", auth, async (req, res) => {
  const result = await Result.findOne({ user: req.user._id });
  res.json({
    quizStarted: req.user.quizStarted,
    quizCompleted: req.user.quizCompleted,
    result: result ? {
      correct: result.correct,
      wrong: result.wrong,
      totalQuestions: result.totalQuestions,
      percentage: result.percentage
    } : null
  });
});

router.post("/submit", auth, async (req, res) => {
  if (req.user.quizCompleted)
    return res.status(409).json({ message: "Quiz has already been submitted" });

  const incoming = Array.isArray(req.body.answers) ? req.body.answers : [];
  const questions = await Question.find({}).lean();

  if (!questions.length) return res.status(400).json({ message: "No questions configured" });
  if (incoming.length !== questions.length)
    return res.status(400).json({ message: `Please answer all ${questions.length} questions` });

  const byId = new Map(incoming.map(a => [String(a.questionId), a.answer]));
  const details = questions.map(q => {
    const selected = byId.get(String(q._id));
    const status = selected === q.correctAnswer ? "Correct" : "Wrong";
    return {
      questionId: q._id,
      question: q.question,
      selectedAnswer: selected,
      correctAnswer: q.correctAnswer,
      status
    };
  });

  const correct = details.filter(x => x.status === "Correct").length;
  const wrong = details.length - correct;
  const percentage = Math.round((correct / details.length) * 10000) / 100;

  const result = await Result.create({
    user: req.user._id,
    studentName: req.user.name,
    studentEmail: req.user.email,
    answers: details,
    totalQuestions: details.length,
    correct, wrong, percentage
  });

  req.user.quizCompleted = true;
  await req.user.save();

  try {
    await require("../utils/sendEmail")(result);
  } catch (e) {
    console.error("Email failed:", e.message);
    // Result is still saved and returned to the student.
  }

  res.json({
    message: "Quiz submitted successfully",
    result: { correct, wrong, totalQuestions: details.length, percentage, answers: details }
  });
});

module.exports = router;
