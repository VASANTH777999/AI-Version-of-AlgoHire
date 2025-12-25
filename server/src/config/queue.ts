import { Queue, Worker, Job } from 'bullmq';

export interface AIJobData {
    messageId: string;
    question: string;
    conversationId: string;
}

const redisConnection = {
    host: process.env.REDIS_URL?.replace('redis://', '').split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379')
};

// Create AI processing queue
export const aiQueue = new Queue<AIJobData>('ai-processing', {
    connection: redisConnection
});

console.log('[Queue] AI processing queue created');

export { Worker, Job };
