
const express = require("express");

const router = express.Router();

const {
    getAIInsights,
    chatWithAI
} = require("../controllers/aiAssistantController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Protect all AI routes
router.use(protect);
router.use(authorizeRoles("Admin", "Employee"));

// Get retail insights
router.get("/insights", getAIInsights);

// Ask Gemini a question
router.post("/chat", chatWithAI);

module.exports = router;
