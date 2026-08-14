require("dotenv").config();
const mongoose = require("mongoose");
const fs = require("fs");
const Question = require("../models/Question");

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const data = JSON.parse(fs.readFileSync("./data/questions.json", "utf8"));
  if (!Array.isArray(data) || !data.length) throw new Error("No questions found");
  await Question.deleteMany({});
  await Question.insertMany(data);
  console.log(`Imported ${data.length} questions`);
  await mongoose.disconnect();
})().catch(e => { console.error(e); process.exit(1); });
