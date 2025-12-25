import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { promises as fs } from 'fs';
import { videoService } from '../services/video.service';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../../uploads');
        await fs.mkdir(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'video-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 200 * 1024 * 1024 }, // 200MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['.mp4', '.mov', '.webm'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowedTypes.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only MP4, MOV, and WebM are allowed.'));
        }
    }
});

// POST /api/videos - Upload video (returns immediately)
router.post('/', upload.single('file'), async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Create video record in database
        const video = await videoService.createVideo({
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            path: req.file.path
        });

        console.log(`[Upload] Video uploaded: ${video.originalName} (${video.id})`);

        // Return immediately - no processing yet
        res.json({
            id: video.id,
            filename: video.filename,
            originalName: video.originalName,
            size: video.size,
            uploadedAt: video.uploadedAt
        });
    } catch (error: any) {
        console.error('[Upload] Error:', error);
        res.status(500).json({ error: 'Upload failed', message: error.message });
    }
});

// GET /api/videos - List all videos with tasks
router.get('/', async (req: Request, res: Response) => {
    try {
        const allVideos = await videoService.getAllVideos();

        // Get tasks for each video and add download URLs
        const videosWithTasks = await Promise.all(
            allVideos.map(async (video) => {
                const tasks = await videoService.getTasksForVideo(video.id);

                // Add download URLs to completed tasks
                const tasksWithUrls = tasks.map(task => ({
                    ...task,
                    download_url: task.status === 'COMPLETED' && task.outputPath
                        ? `/api/outputs/${task.outputPath}`
                        : null
                }));

                return {
                    video: {
                        id: video.id,
                        filename: video.filename,
                        original_filename: video.originalName,
                        size: video.size,
                        uploaded_at: video.uploadedAt
                    },
                    tasks: tasksWithUrls.map(task => ({
                        id: task.id,
                        variant: task.variant,
                        profile: task.profile,
                        state: task.status,
                        progress: task.progress,
                        download_url: task.download_url,
                        error: task.error,
                        queued_at: task.queuedAt,
                        processing_at: task.startedAt,
                        completed_at: task.completedAt,
                        failed_at: task.failedAt
                    }))
                };
            })
        );

        res.json(videosWithTasks);
    } catch (error: any) {
        console.error('[Videos] Error:', error);
        res.status(500).json({ error: 'Failed to fetch videos' });
    }
});

// GET /api/videos/:id - Get single video
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const video = await videoService.getVideo(parseInt(req.params.id));
        if (!video) {
            return res.status(404).json({ error: 'Video not found' });
        }
        res.json(video);
    } catch (error: any) {
        console.error('[Video] Error:', error);
        res.status(500).json({ error: 'Failed to fetch video' });
    }
});

// GET /api/videos/:id/tasks - Get tasks for video
router.get('/:id/tasks', async (req: Request, res: Response) => {
    try {
        const tasks = await videoService.getTasksForVideo(parseInt(req.params.id));
        res.json({ tasks });
    } catch (error: any) {
        console.error('[Video Tasks] Error:', error);
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
});

export default router;
