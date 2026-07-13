const express = require("express");
const router = express.Router();

const aiController = require("../controllers/ai.controller");

/**
 * Endpoint AI analysis
 */
router.post("/analyze", aiController.analyzeLogs);

/**
 * Endpoint Q&A: domanda in linguaggio naturale sui log
 */
router.post("/ask", aiController.askQuestion);

module.exports = router;