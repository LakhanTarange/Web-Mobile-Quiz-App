const router = require("express").Router();
const jwt = require("jsonwebtoken");
const Result = require("../models/Result");
const User = require("../models/User");
const adminAuth = require("../middleware/adminMiddleware");

// Admin logs in with a fixed email + password set in the backend .env file.
// This is separate from student accounts - there is only ever one admin.
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  const validEmail = String(email || "").toLowerCase().trim() === String(process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const validPassword = String(password || "") === String(process.env.ADMIN_PASSWORD || "");

  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ message: "Admin login is not configured. Set ADMIN_PASSWORD in the backend .env file." });
  }
  if (!validEmail || !validPassword) {
    return res.status(401).json({ message: "Invalid admin email or password" });
  }

  const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "12h" });
  res.json({ token });
});

// Summary list of every student: whether they've started/finished, and their score if done.
router.get("/students", adminAuth, async (req, res) => {
  const users = await User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean();
  const results = await Result.find({}, { user: 1, correct: 1, wrong: 1, totalQuestions: 1, percentage: 1, submittedAt: 1 }).lean();
  const resultByUser = new Map(results.map(r => [String(r.user), r]));

  const students = users.map(u => {
    const r = resultByUser.get(String(u._id));
    return {
      id: u._id,
      name: u.name,
      email: u.email,
      quizStarted: u.quizStarted,
      quizCompleted: u.quizCompleted,
      registeredAt: u.createdAt,
      correct: r ? r.correct : null,
      wrong: r ? r.wrong : null,
      totalQuestions: r ? r.totalQuestions : null,
      percentage: r ? r.percentage : null,
      submittedAt: r ? r.submittedAt : null
    };
  });

  res.json(students);
});

// Full question-by-question answer sheet for one student.
router.get("/results/:userId", adminAuth, async (req, res) => {
  const result = await Result.findOne({ user: req.params.userId }).lean();
  if (!result) return res.status(404).json({ message: "This student has not submitted the quiz yet" });
  res.json(result);
});

module.exports = router;
