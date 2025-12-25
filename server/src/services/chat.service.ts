import { db, messages, conversations, Message, NewMessage } from '../db';
import { eq, desc } from 'drizzle-orm';
import { aiQueue } from '../config/queue';

export class ChatService {
    // Create or get conversation
    async getOrCreateConversation(userId: string): Promise<string> {
        const existing = await db.select()
            .from(conversations)
            .where(eq(conversations.userId, userId))
            .limit(1);

        if (existing.length > 0) {
            return existing[0].id;
        }

        const [newConv] = await db.insert(conversations)
            .values({ userId })
            .returning();

        return newConv.id;
    }

    // Create message and queue job
    async askQuestion(question: string, userId: string = 'default'): Promise<Message> {
        const conversationId = await this.getOrCreateConversation(userId);

        // Create message with pending status
        const [message] = await db.insert(messages)
            .values({
                conversationId,
                question,
                status: 'pending'
            })
            .returning();

        // Add job to queue
        await (aiQueue as any).add('process-question', {
            messageId: message.id,
            question: message.question,
            conversationId: message.conversationId
        });

        console.log(`[Chat] Question queued: ${message.id}`);
        return message;
    }

    // Get message status
    async getMessageStatus(messageId: string): Promise<Message | null> {
        const [message] = await db.select()
            .from(messages)
            .where(eq(messages.id, messageId))
            .limit(1);

        return message || null;
    }

    // Get conversation history
    async getHistory(userId: string = 'default', limit: number = 50): Promise<Message[]> {
        const conversationId = await this.getOrCreateConversation(userId);

        const history = await db.select()
            .from(messages)
            .where(eq(messages.conversationId, conversationId))
            .orderBy(desc(messages.createdAt))
            .limit(limit);

        return history.reverse();
    }

    // Clear conversation history
    async clearHistory(userId: string): Promise<void> {
        const conversationId = await this.getOrCreateConversation(userId);

        // Delete all messages for this conversation
        await db.delete(messages)
            .where(eq(messages.conversationId, conversationId));

        console.log(`[Chat] Cleared history for user: ${userId}`);
    }

    // Update message with answer
    async updateMessage(messageId: string, answer: string, status: 'completed' | 'failed', error?: string): Promise<void> {
        await db.update(messages)
            .set({
                answer,
                status,
                error,
                updatedAt: new Date()
            })
            .where(eq(messages.id, messageId));

        console.log(`[Chat] Message updated: ${messageId} - ${status}`);
    }
}

export const chatService = new ChatService();
