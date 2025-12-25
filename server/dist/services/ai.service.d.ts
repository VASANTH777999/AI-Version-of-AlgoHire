export interface AIResponse {
    answer: string;
    error?: string;
}
export declare function generateAIResponse(question: string, conversationHistory?: Array<{
    question: string;
    answer: string;
}>): Promise<AIResponse>;
//# sourceMappingURL=ai.service.d.ts.map