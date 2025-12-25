import { pgTable, serial, text, bigint, timestamp, integer, pgEnum } from 'drizzle-orm/pg-core';

// Task status enum
export const taskStatusEnum = pgEnum('task_status', [
    'QUEUED',
    'PROCESSING',
    'COMPLETED',
    'FAILED'
]);

// Videos table
export const videos = pgTable('videos', {
    id: serial('id').primaryKey(),
    filename: text('filename').notNull(),
    originalName: text('original_name').notNull(),
    size: bigint('size', { mode: 'number' }).notNull(),
    path: text('path').notNull(),
    uploadedAt: timestamp('uploaded_at').defaultNow().notNull()
});

// Video tasks table
export const videoTasks = pgTable('video_tasks', {
    id: serial('id').primaryKey(),
    videoId: integer('video_id').references(() => videos.id, { onDelete: 'cascade' }).notNull(),
    variant: text('variant').notNull(), // V1 or V2
    profile: text('profile').notNull(), // P1, P2, or P3
    processingAlgorithm: text('processing_algorithm').notNull().default('ffmpeg'), // ffmpeg, handbrake, moviepy
    status: taskStatusEnum('status').default('QUEUED').notNull(),
    progress: integer('progress').default(0).notNull(),
    outputPath: text('output_path'),
    error: text('error'),
    queuedAt: timestamp('queued_at').defaultNow().notNull(),
    startedAt: timestamp('started_at'),
    completedAt: timestamp('completed_at'),
    failedAt: timestamp('failed_at')
});

// Types
export type Video = typeof videos.$inferSelect;
export type NewVideo = typeof videos.$inferInsert;
export type VideoTask = typeof videoTasks.$inferSelect;
export type NewVideoTask = typeof videoTasks.$inferInsert;
