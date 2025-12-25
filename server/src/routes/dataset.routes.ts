import { Router, Request, Response } from 'express';
import path from 'path';
import { promises as fs } from 'fs';
import { videoService } from '../services/video.service';
import { videoQueue } from '../config/video-queue';

const router = Router();

// GET /api/dataset/videos - List dataset videos
router.get('/videos', async (req: Request, res: Response) => {
    try {
        // Read from Video Testset Data directory
        // Use process.cwd() to get project root, works in both dev and production
        const datasetDir = path.join(process.cwd(), 'Video Testset Data_Video Forge Hackathon');

        console.log(`[Dataset] Looking for videos in: ${datasetDir}`);

        try {
            const files = await fs.readdir(datasetDir);

            const videoFiles = files.filter(f =>
                f.endsWith('.mp4') || f.endsWith('.avi') || f.endsWith('.mov') || f.endsWith('.mkv') || f.endsWith('.webm')
            );

            console.log(`[Dataset] Found ${videoFiles.length} videos in dataset folder`);

            const videos = await Promise.all(videoFiles.map(async (filename) => {
                const filePath = path.join(datasetDir, filename);
                const stats = await fs.stat(filePath);

                return {
                    filename,
                    size: stats.size,
                    createdAt: stats.birthtime.toISOString()
                };
            }));

            console.log(`[Dataset] Returning ${videos.length} videos to frontend`);
            res.json({ videos });
        } catch (err: any) {
            console.error('[Dataset] Read error:', err.message);
            console.error('[Dataset] Full error:', err);
            res.json({ videos: [] });
        }
    } catch (error: any) {
        console.error('[Dataset] Error:', error);
        res.status(500).json({ error: 'Failed to fetch dataset videos' });
    }
});

// POST /api/dataset/videos - Create processing tasks for dataset video
router.post('/videos', async (req: Request, res: Response) => {
    try {
        const { filename, variants, profiles, processingAlgorithm = 'ffmpeg' } = req.body;

        if (!filename) {
            return res.status(400).json({ error: 'Filename is required' });
        }

        // Validate processing algorithm
        const validAlgorithms = ['ffmpeg', 'handbrake', 'moviepy'];
        if (!validAlgorithms.includes(processingAlgorithm)) {
            return res.status(400).json({
                error: `Invalid processing algorithm. Must be one of: ${validAlgorithms.join(', ')}`
            });
        }

        // Get the full path to the dataset video
        // Use process.cwd() to get project root
        const datasetDir = path.join(process.cwd(), 'Video Testset Data_Video Forge Hackathon');
        const videoPath = path.join(datasetDir, filename);

        console.log(`[Dataset] Looking for video at: ${videoPath}`);

        // Check if file exists
        try {
            await fs.access(videoPath);
        } catch {
            return res.status(404).json({ error: 'Video file not found in dataset' });
        }

        // Get file stats
        const stats = await fs.stat(videoPath);

        // Create video record in database
        const video = await videoService.createVideo({
            filename: filename,
            originalName: filename,
            size: stats.size,
            path: videoPath
        });

        // Parse variants and profiles
        const variantList = Array.isArray(variants) ? variants : variants.split(',');
        const profileList = Array.isArray(profiles) ? profiles : profiles.split(',');

        const createdTasks = [];

        // Create task for each variant/profile combination
        for (const variant of variantList) {
            for (const profile of profileList) {
                const task = await videoService.createTask({
                    videoId: video.id,
                    variant: variant.trim(),
                    profile: profile.trim(),
                    processingAlgorithm,
                    status: 'QUEUED'
                });

                // Add job to BullMQ queue
                await videoQueue.add('process-video', {
                    taskId: task.id,
                    videoId: task.videoId,
                    variant: task.variant,
                    profile: task.profile,
                    processingAlgorithm: task.processingAlgorithm
                });

                createdTasks.push(task);
            }
        }

        console.log(`[Dataset] Created ${createdTasks.length} tasks for dataset video: ${filename} with ${processingAlgorithm} algorithm`);

        res.json({
            success: true,
            videoId: video.id,
            tasks: createdTasks
        });
    } catch (error: any) {
        console.error('[Dataset] Task creation error:', error);
        res.status(500).json({ error: 'Failed to create tasks', message: error.message });
    }
});

export default router;
