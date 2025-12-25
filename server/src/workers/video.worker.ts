import { Worker, Job } from 'bullmq';
import { VideoJobData } from '../config/video-queue';
import { videoService } from '../services/video.service';
import { processVideo } from '../services/processing.service';

const redisConnection = {
    host: process.env.REDIS_URL?.replace('redis://', '').split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379')
};

// Create video processing worker
export const videoWorker = new Worker<VideoJobData>(
    'video-processing',
    async (job: Job<VideoJobData>) => {
        const { taskId, videoId, variant, profile, processingAlgorithm } = job.data;

        console.log(`[VideoWorker] Processing job ${job.id} - Task ${taskId} (${variant}/${profile}) with ${processingAlgorithm}`);

        try {
            // Update status: QUEUED → PROCESSING
            await videoService.updateTaskStatus(taskId, 'PROCESSING');

            // Get video details
            const video = await videoService.getVideo(videoId);
            if (!video) {
                throw new Error(`Video ${videoId} not found`);
            }

            // Process video with selected algorithm and progress updates
            const outputFilename = await processVideo(
                video.path,
                variant,
                profile,
                processingAlgorithm as 'ffmpeg' | 'handbrake' | 'moviepy',
                async (progress) => {
                    await videoService.updateTaskProgress(taskId, progress);
                    console.log(`[VideoWorker] Task ${taskId} progress: ${progress}%`);
                }
            );

            // Update status: PROCESSING → COMPLETED
            await videoService.updateTaskStatus(taskId, 'COMPLETED', {
                outputPath: outputFilename,
                progress: 100
            });

            console.log(`[VideoWorker] Task ${taskId} completed: ${outputFilename}`);
            return { success: true, taskId, outputPath: outputFilename };

        } catch (error: any) {
            console.error(`[VideoWorker] Task ${taskId} failed:`, error);

            // Update status: PROCESSING → FAILED
            await videoService.updateTaskStatus(taskId, 'FAILED', {
                error: error.message
            });

            throw error;
        }
    },
    {
        connection: redisConnection,
        concurrency: 3, // Process up to 3 videos concurrently
        limiter: {
            max: 5, // Max 5 jobs
            duration: 60000 // per 60 seconds
        }
    }
);

videoWorker.on('completed', (job: any) => {
    console.log(`[VideoWorker] Job ${job.id} completed`);
});

videoWorker.on('failed', (job: any, err: Error) => {
    console.error(`[VideoWorker] Job ${job?.id} failed:`, err.message);
});

videoWorker.on('error', (err: Error) => {
    console.error('[VideoWorker] Worker error:', err);
});

console.log('[VideoWorker] Video processing worker started');

