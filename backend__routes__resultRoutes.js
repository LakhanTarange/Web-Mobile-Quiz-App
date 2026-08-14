const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const Result = require("../models/Result");

router.get("/me", auth, async (req, res) => {
  const result = await Result.findOne({ user: req.user._id });
  if (!result) return res.status(404).json({ message: "Result not found" });
  res.json(result);
});

module.exports = router;
