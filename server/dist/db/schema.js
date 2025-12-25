"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.messages = exports.conversations = exports.messageStatusEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
// Message status enum
exports.messageStatusEnum = (0, pg_core_1.pgEnum)('message_status', [
    'pending',
    'processing',
    'completed',
    'failed'
]);
// Conversations table
exports.conversations = (0, pg_core_1.pgTable)('conversations', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    userId: (0, pg_core_1.text)('user_id').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull()
});
// Messages table
exports.messages = (0, pg_core_1.pgTable)('messages', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    conversationId: (0, pg_core_1.uuid)('conversation_id').references(() => exports.conversations.id).notNull(),
    question: (0, pg_core_1.text)('question').notNull(),
    answer: (0, pg_core_1.text)('answer'),
    status: (0, exports.messageStatusEnum)('status').default('pending').notNull(),
    error: (0, pg_core_1.text)('error'),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull()
});
//# sourceMappingURL=schema.js.map