"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatService = exports.ChatService = void 0;
const db_1 = require("../db");
const drizzle_orm_1 = require("drizzle-orm");
const queue_1 = require("../config/queue");
class ChatService {
    // Create or get conversation
    async getOrCreateConversation(userId) {
        const existing = await db_1.db.select()
            .from(db_1.conversations)
            .where((0, drizzle_orm_1.eq)(db_1.conversations.userId, userId))
            .limit(1);
        if (existing.length > 0) {
            return existing[0].id;
        }
        const [newConv] = await db_1.db.insert(db_1.conversations)
            .values({ userId })
            .returning();
        return newConv.id;
    }
    // Create message and queue job
    async askQuestion(question, userId = 'default') {
        const conversationId = await this.getOrCreateConversation(userId);
        // Create message with pending status
        const [message] = await db_1.db.insert(db_1.messages)
            .values({
            conversationId,
            question,
            status: 'pending'
        })
            .returning();
        // Add job to queue
        await queue_1.aiQueue.add('process-question', {
            messageId: message.id,
            question: message.question,
            conversationId: message.conversationId
        });
        console.log(`[Chat] Question queued: ${message.id}`);
        return message;
    }
    // Get message status
    async getMessageStatus(messageId) {
        const [message] = await db_1.db.select()
            .from(db_1.messages)
            .where((0, drizzle_orm_1.eq)(db_1.messages.id, messageId))
            .limit(1);
        return message || null;
    }
    // Get conversation history
    async getHistory(userId = 'default', limit = 50) {
        const conversationId = await this.getOrCreateConversation(userId);
        const history = await db_1.db.select()
            .from(db_1.messages)
            .where((0, drizzle_orm_1.eq)(db_1.messages.conversationId, conversationId))
            .orderBy((0, drizzle_orm_1.desc)(db_1.messages.createdAt))
            .limit(limit);
        return history.reverse();
    }
    // Update message with answer
    async updateMessage(messageId, answer, status, error) {
        await db_1.db.update(db_1.messages)
            .set({
            answer,
            status,
            error,
            updatedAt: new Date()
        })
            .where((0, drizzle_orm_1.eq)(db_1.messages.id, messageId));
        console.log(`[Chat] Message updated: ${messageId} - ${status}`);
    }
}
exports.ChatService = ChatService;
exports.chatService = new ChatService();
//# sourceMappingURL=chat.service.js.map