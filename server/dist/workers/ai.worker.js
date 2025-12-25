"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiWorker = void 0;
const bullmq_1 = require("bullmq");
const ai_service_1 = require("../services/ai.service");
const chat_service_1 = require("../services/chat.service");
const db_1 = require("../db");
const drizzle_orm_1 = require("drizzle-orm");
const redisConnection = {
    host: process.env.REDIS_URL?.replace('redis://', '').split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379')
};
// Create worker for processing AI jobs
exports.aiWorker = new bullmq_1.Worker('ai-processing', async (job) => {
    const { messageId, question, conversationId } = job.data;
    console.log(`[Worker] Processing job ${job.id} for message ${messageId}`);
    try {
        // Update status to processing
        await db_1.db.update(db_1.messages)
            .set({ status: 'processing', updatedAt: new Date() })
            .where((0, drizzle_orm_1.eq)(db_1.messages.id, messageId));
        // Get conversation history for context
        const history = await db_1.db.select()
            .from(db_1.messages)
            .where((0, drizzle_orm_1.eq)(db_1.messages.conversationId, conversationId))
            .limit(10);
        const conversationHistory = history
            .filter((m) => m.answer && m.id !== messageId)
            .map((m) => ({ question: m.question, answer: m.answer }));
        // Generate AI response
        const { answer, error } = await (0, ai_service_1.generateAIResponse)(question, conversationHistory);
        // Update message with result
        if (error) {
            await chat_service_1.chatService.updateMessage(messageId, answer, 'failed', error);
        }
        else {
            await chat_service_1.chatService.updateMessage(messageId, answer, 'completed');
        }
        console.log(`[Worker] Job ${job.id} completed successfully`);
        return { success: true, messageId };
    }
    catch (error) {
        console.error(`[Worker] Job ${job.id} failed:`, error);
        await chat_service_1.chatService.updateMessage(messageId, 'An error occurred while processing your question.', 'failed', error.message);
        throw error;
    }
}, {
    connection: redisConnection,
    concurrency: 3,
    limiter: {
        max: 10,
        duration: 60000
    }
});
exports.aiWorker.on('completed', (job) => {
    console.log(`[Worker] Job ${job.id} has completed`);
});
exports.aiWorker.on('failed', (job, err) => {
    console.error(`[Worker] Job ${job?.id} has failed:`, err.message);
});
exports.aiWorker.on('error', (err) => {
    console.error('[Worker] Error:', err);
});
console.log('[Worker] AI worker started');
//# sourceMappingURL=ai.worker.js.map