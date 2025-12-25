import { Worker, Job } from 'bullmq';
import { AIJobData } from '../config/queue';
import { generateAIResponse } from '../services/ai.service';
import { chatService } from '../services/chat.service';
import { db, messages } from '../db';
import { eq } from 'drizzle-orm';

const redisConnection = {
    host: process.env.REDIS_URL?.replace('redis://', '').split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379')
};

// Create worker for processing AI jobs
export const aiWorker = new Worker<AIJobData>(
    'ai-processing',
    async (job: Job<AIJobData>) => {
        const { messageId, question, conversationId } = job.data;

        console.log(`[Worker] Processing job ${job.id} for message ${messageId}`);

        try {
            // Update status to processing
            await db.update(messages)
                .set({ status: 'processing', updatedAt: new Date() })
                .where(eq(messages.id, messageId));

            // Get conversation history for context
            const history = await db.select()
                .from(messages)
                .where(eq(messages.conversationId, conversationId))
                .limit(10);

            const conversationHistory = history
                .filter((m: any) => m.answer && m.id !== messageId)
                .map((m: any) => ({ question: m.question, answer: m.answer! }));

            // Generate AI response
            const { answer, error } = await generateAIResponse(question, conversationHistory);

            // Update message with result
            if (error) {
                await chatService.updateMessage(messageId, answer, 'failed', error);
            } else {
                await chatService.updateMessage(messageId, answer, 'completed');
            }

            console.log(`[Worker] Job ${job.id} completed successfully`);
            return { success: true, messageId };

        } catch (error: any) {
            console.error(`[Worker] Job ${job.id} failed:`, error);

            await chatService.updateMessage(
                messageId,
                'An error occurred while processing your question.',
                'failed',
                error.message
            );

            throw error;
        }
    },
    {
        connection: redisConnection,
        concurrency: 3,
        limiter: {
            max: 10,
            duration: 60000
        }
    }
);

aiWorker.on('completed', (job: any) => {
    console.log(`[Worker] Job ${job.id} has completed`);
});

aiWorker.on('failed', (job: any, err: Error) => {
    console.error(`[Worker] Job ${job?.id} has failed:`, err.message);
});

aiWorker.on('error', (err: Error) => {
    console.error('[Worker] Error:', err);
});

console.log('[Worker] AI worker started');
