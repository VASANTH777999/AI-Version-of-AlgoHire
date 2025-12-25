import { Queue } from 'bullmq';
import { redisClient } from './redis';

export interface VideoJobData {
    taskId: number;
    videoId: number;
    variant: string;
    profile: string;
    processingAlgorithm: string; // 'ffmpeg', 'handbrake', 'moviepy'
}

// Create video processing queue
export const videoQueue = new Queue<VideoJobData>('video-processing', {
    connection: {
        host: process.env.REDIS_URL?.replace('redis://', '').split(':')[0] || 'localhost',
        port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379')
    }
});

console.log('[Queue] Video processing queue created');
