-- Add processing_algorithm column to video_tasks table
ALTER TABLE video_tasks 
ADD COLUMN IF NOT EXISTS processing_algorithm TEXT NOT NULL DEFAULT 'ffmpeg';

-- Add comment for documentation
COMMENT ON COLUMN video_tasks.processing_algorithm IS 'Processing algorithm used: ffmpeg, handbrake, or moviepy';
