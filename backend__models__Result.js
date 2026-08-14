const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  studentName: String,
  studentEmail: String,
  answers: [{
    questionId: mongoose.Schema.Types.ObjectId,
    question: String,
    selectedAnswer: String,
    correctAnswer: String,
    status: String
  }],
  totalQuestions: Number,
  correct: Number,
  wrong: Number,
  percentage: Number,
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Result", resultSchema);
