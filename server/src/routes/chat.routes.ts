import { Router, Request, Response } from 'express';
import { chatService } from '../services/chat.service';

const router = Router();

// POST /api/chat/ask - Submit a question
router.post('/ask', async (req: Request, res: Response) => {
    try {
        const { question, userId } = req.body;

        if (!question || typeof question !== 'string') {
            return res.status(400).json({ error: 'Question is required' });
        }

        const message = await chatService.askQuestion(question, userId || 'default');

        res.json({
            messageId: message.id,
            status: message.status,
            question: message.question
        });
    } catch (error: any) {
        console.error('[API] Error in /ask:', error);
        res.status(500).json({ error: 'Failed to process question' });
    }
});

// GET /api/chat/status/:messageId - Get message status
router.get('/status/:messageId', async (req: Request, res: Response) => {
    try {
        const { messageId } = req.params;

        const message = await chatService.getMessageStatus(messageId);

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
    } catch (error: any) {
        console.error('[API] Error in /status:', error);
        res.status(500).json({ error: 'Failed to get message status' });
    }
});

// GET /api/chat/history - Get conversation history
router.get('/history', async (req: Request, res: Response) => {
    try {
        const { userId, limit } = req.query;

        const history = await chatService.getHistory(
            (userId as string) || 'default',
            limit ? parseInt(limit as string) : 50
        );

        res.json({
            messages: history.map(m => ({
                id: m.id,
                question: m.question,
                answer: m.answer,
                status: m.status,
                createdAt: m.createdAt
            }))
        });
    } catch (error: any) {
        console.error('[API] Error in /history:', error);
        res.status(500).json({ error: 'Failed to get history' });
    }
});

// DELETE /api/chat/clear - Clear conversation history
router.delete('/clear', async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;

        await chatService.clearHistory((userId as string) || 'default');

        console.log(`[API] Cleared chat history for user: ${userId || 'default'}`);

        res.json({
            success: true,
            message: 'Chat history cleared successfully'
        });
    } catch (error: any) {
        console.error('[API] Error in /clear:', error);
        res.status(500).json({ error: 'Failed to clear history' });
    }
});

export default router;
