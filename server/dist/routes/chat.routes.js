"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const chat_service_1 = require("../services/chat.service");
const router = (0, express_1.Router)();
// POST /api/chat/ask - Submit a question
router.post('/ask', async (req, res) => {
    try {
        const { question, userId } = req.body;
        if (!question || typeof question !== 'string') {
            return res.status(400).json({ error: 'Question is required' });
        }
        const message = await chat_service_1.chatService.askQuestion(question, userId || 'default');
        res.json({
            messageId: message.id,
            status: message.status,
            question: message.question
        });
    }
    catch (error) {
        console.error('[API] Error in /ask:', error);
        res.status(500).json({ error: 'Failed to process question' });
    }
});
// GET /api/chat/status/:messageId - Get message status
router.get('/status/:messageId', async (req, res) => {
    try {
        const { messageId } = req.params;
        const message = await chat_service_1.chatService.getMessageStatus(messageId);
        if (!message) {
            return res.status(404).json({ error: 'Message not found' });
        }
        res.json({
            id: message.id,
            question: message.question,
            answer: message.answer,
            status: message.status,
            error: message.error,
            createdAt: message.createdAt,
            updatedAt: message.updatedAt
        });
    }
    catch (error) {
        console.error('[API] Error in /status:', error);
        res.status(500).json({ error: 'Failed to get message status' });
    }
});
// GET /api/chat/history - Get conversation history
router.get('/history', async (req, res) => {
    try {
        const { userId, limit } = req.query;
        const history = await chat_service_1.chatService.getHistory(userId || 'default', limit ? parseInt(limit) : 50);
        res.json({
            messages: history.map(m => ({
                id: m.id,
                question: m.question,
                answer: m.answer,
                status: m.status,
                createdAt: m.createdAt
            }))
        });
    }
    catch (error) {
        console.error('[API] Error in /history:', error);
        res.status(500).json({ error: 'Failed to get history' });
    }
});
exports.default = router;
//# sourceMappingURL=chat.routes.js.map