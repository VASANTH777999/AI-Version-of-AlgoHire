"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const redis_1 = require("./config/redis");
const chat_routes_1 = __importDefault(require("./routes/chat.routes"));
require("./workers/ai.worker"); // Start the worker
const app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// API Routes
app.use('/api/chat', chat_routes_1.default);
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Serve static files (for outputs)
app.use('/outputs', express_1.default.static(path_1.default.join(__dirname, '../outputs')));
const PORT = process.env.PORT || 4000;
async function startServer() {
    try {
        // Connect to Redis
        await (0, redis_1.connectRedis)();
        console.log('[Server] Redis connected');
        // Start Express server
        app.listen(PORT, () => {
            console.log(`[Server] Running on port ${PORT}`);
            console.log(`[Server] Health check: http://localhost:${PORT}/health`);
            console.log(`[Server] Chat API: http://localhost:${PORT}/api/chat`);
        });
    }
    catch (error) {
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
//# sourceMappingURL=index.js.map