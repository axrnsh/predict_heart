const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middlewares/authMiddleware");
const { getHistory, getHistoryById, predict } = require("../controllers/predictController");

router.get("/index", authMiddleware, (req, res) => {
  res.render("index", { user: req.user });
});
router.post("/predict", authMiddleware, predict);
router.get("/history", authMiddleware, getHistory);
router.get("/history/:id", authMiddleware, getHistoryById);

module.exports = router;