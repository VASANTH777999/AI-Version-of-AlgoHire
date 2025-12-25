import { db } from '../db';
import { videos, videoTasks, Video, VideoTask, NewVideo, NewVideoTask } from '../db/video-schema';
import { eq, desc } from 'drizzle-orm';

export class VideoService {
    // Create video record
    async createVideo(data: NewVideo): Promise<Video> {
        const [video] = await db.insert(videos)
            .values(data)
            .returning();

        console.log(`[Video] Created video: ${video.id} - ${video.originalName}`);
        return video;
    }

    // Get video by ID
    async getVideo(id: number): Promise<Video | null> {
        const [video] = await db.select()
            .from(videos)
            .where(eq(videos.id, id))
            .limit(1);

        return video || null;
    }

    // Get all videos
    async getAllVideos(): Promise<Video[]> {
        const allVideos = await db.select()
            .from(videos)
            .orderBy(desc(videos.uploadedAt));

        return allVideos;
    }

    // Create task
    async createTask(data: NewVideoTask): Promise<VideoTask> {
        const [task] = await db.insert(videoTasks)
            .values(data)
            .returning();

        console.log(`[Task] Created task: ${task.id} - ${task.variant}/${task.profile} for video ${task.videoId}`);
        return task;
    }

    // Get task by ID
    async getTask(id: number): Promise<VideoTask | null> {
        const [task] = await db.select()
            .from(videoTasks)
            .where(eq(videoTasks.id, id))
            .limit(1);

        return task || null;
    }

    // Get all tasks
    async getAllTasks(): Promise<VideoTask[]> {
        const tasks = await db.select()
            .from(videoTasks)
            .orderBy(desc(videoTasks.queuedAt));

        return tasks;
    }

    // Get tasks for video
    async getTasksForVideo(videoId: number): Promise<VideoTask[]> {
        const tasks = await db.select()
            .from(videoTasks)
            .where(eq(videoTasks.videoId, videoId))
            .orderBy(desc(videoTasks.queuedAt));

        return tasks;
    }

    // Update task status
    async updateTaskStatus(
        id: number,
        status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED',
        updates: Partial<VideoTask> = {}
    ): Promise<void> {
        const updateData: any = { status, ...updates };

        if (status === 'PROCESSING') {
            updateData.startedAt = new Date();
        } else if (status === 'COMPLETED') {
            updateData.completedAt = new Date();
            updateData.progress = 100;
        } else if (status === 'FAILED') {
            updateData.failedAt = new Date();
        }

        await db.update(videoTasks)
            .set(updateData)
            .where(eq(videoTasks.id, id));

        console.log(`[Task] Updated task ${id}: ${status}`);
    }

    // Update task progress
    async updateTaskProgress(id: number, progress: number): Promise<void> {
        await db.update(videoTasks)
            .set({ progress })
            .where(eq(videoTasks.id, id));
    }
}

export const videoService = new VideoService();
