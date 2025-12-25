import { Message } from '../db';
export declare class ChatService {
    getOrCreateConversation(userId: string): Promise<string>;
    askQuestion(question: string, userId?: string): Promise<Message>;
    getMessageStatus(messageId: string): Promise<Message | null>;
    getHistory(userId?: string, limit?: number): Promise<Message[]>;
    updateMessage(messageId: string, answer: string, status: 'completed' | 'failed', error?: string): Promise<void>;
}
export declare const chatService: ChatService;
//# sourceMappingURL=chat.service.d.ts.map