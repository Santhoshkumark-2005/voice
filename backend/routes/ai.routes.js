const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');

router.post('/ask-ai', aiController.askAI);
router.get('/ai-status', aiController.getAIStatus);
router.get('/conversations/:userId', aiController.getConversations);

module.exports = router;
