import { Router, Request, Response } from 'express';
import { videoService } from '../services/video.service';
import { videoQueue } from '../config/video-queue';

const router = Router();

// POST /api/tasks - Create processing tasks
router.post('/', async (req: Request, res: Response) => {
    try {
        const { videoId, variants, profiles, processingAlgorithm = 'ffmpeg' } = req.body;

        if (!videoId || !variants || !profiles) {
            return res.status(400).json({
                error: 'Missing required fields: videoId, variants, profiles'
            });
        }

        // Validate processing algorithm
        const validAlgorithms = ['ffmpeg', 'handbrake', 'moviepy'];
        if (!validAlgorithms.includes(processingAlgorithm)) {
            return res.status(400).json({
                error: `Invalid processing algorithm. Must be one of: ${validAlgorithms.join(', ')}`
            });
        }

        // Verify video exists
        const video = await videoService.getVideo(videoId);
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }

        const variantList = Array.isArray(variants) ? variants : variants.split(',');
        const profileList = Array.isArray(profiles) ? profiles : profiles.split(',');

        const createdTasks = [];

        // Create task for each variant/profile combination
        for (const variant of variantList) {
            for (const profile of profileList) {
                // Create task record (status: QUEUED)
                const task = await videoService.createTask({
                    videoId,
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

        console.log(`[Tasks] Created ${createdTasks.length} tasks for video ${videoId} with ${processingAlgorithm} algorithm`);

        res.json({
            success: true,
            tasks: createdTasks
        });
    } catch (error: any) {
        console.error('[Tasks] Create error:', error);
        res.status(500).json({ error: 'Failed to create tasks', message: error.message });
    }
});

// GET /api/tasks - Get all tasks
router.get('/', async (req: Request, res: Response) => {
    try {
        const tasks = await videoService.getAllTasks();
        res.json({ tasks });
    } catch (error: any) {
        console.error('[Tasks] Error:', error);
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
});

// GET /api/tasks/:id - Get single task
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const task = await videoService.getTask(parseInt(req.params.id));
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        res.json(task);
    } catch (error: any) {
        console.error('[Task] Error:', error);
        res.status(500).json({ error: 'Failed to fetch task' });
    }
});

export default router;
