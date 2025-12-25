"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Job = exports.Worker = exports.aiQueue = void 0;
const bullmq_1 = require("bullmq");
Object.defineProperty(exports, "Worker", { enumerable: true, get: function () { return bullmq_1.Worker; } });
Object.defineProperty(exports, "Job", { enumerable: true, get: function () { return bullmq_1.Job; } });
const redisConnection = {
    host: process.env.REDIS_URL?.replace('redis://', '').split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379')
};
// Create AI processing queue
exports.aiQueue = new bullmq_1.Queue('ai-processing', {
    connection: redisConnection
});
console.log('[Queue] AI processing queue created');
//# sourceMappingURL=queue.js.map