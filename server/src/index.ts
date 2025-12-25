import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { connectRedis } from './config/redis';
import { runMigrations } from './db/migrate';
import chatRoutes from './routes/chat.routes';
import './workers/ai.worker'; // Start AI worker
import './workers/video.worker'; // Start video worker

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/chat', chatRoutes);

// Import video routes
import videoRoutes from './routes/video.routes';
import datasetRoutes from './routes/dataset.routes';
import taskRoutes from './routes/task.routes';
import outputsRoutes from './routes/outputs.routes';

app.use('/api/videos', videoRoutes);
app.use('/api/dataset', datasetRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/outputs', outputsRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files (for outputs)
app.use('/outputs', express.static(path.join(__dirname, '../outputs')));

const PORT = process.env.PORT || 4000;

async function startServer() {
    try {
        // Run database migrations
        await runMigrations();

        // Connect to Redis
        await connectRedis();
        console.log('[Server] Redis connected');

        // Start Express server
        app.listen(PORT, () => {
            console.log(`[Server] Running on port ${PORT}`);
            console.log(`[Server] Health check: http://localhost:${PORT}/health`);
            console.log(`[Server] Chat API: http://localhost:${PORT}/api/chat`);
        });
    } catch (error) {
        console.error('[Server] Failed to start:', error);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    console.log('[Server] SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('[Server] SIGINT received, shutting down gracefully');
    process.exit(0);
});

startServer();
