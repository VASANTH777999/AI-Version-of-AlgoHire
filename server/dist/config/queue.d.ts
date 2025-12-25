import { Queue, Worker, Job } from 'bullmq';
export interface AIJobData {
    messageId: string;
    question: string;
    conversationId: string;
}
export declare const aiQueue: Queue<AIJobData, any, string, AIJobData, any, string>;
export { Worker, Job };
//# sourceMappingURL=queue.d.ts.map