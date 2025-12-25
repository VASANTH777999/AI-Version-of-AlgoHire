import Groq from 'groq-sdk';

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || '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'
});

export interface AIResponse {
    answer: string;
    error?: string;
}

export async function generateAIResponse(question: string, conversationHistory: Array<{ question: string, answer: string }> = []): Promise<AIResponse> {
    try {
        console.log('[AI] Generating response for:', question);

        // Build messages array with conversation history
        const messages: any[] = [
            {
                role: 'system',
                content: 'You are a helpful AI assistant for the ALgoHire Video platform. You help users with video processing questions, platform features, and general queries. Be concise, friendly, and informative.'
            }
        ];

        // Add conversation history
        conversationHistory.forEach(({ question, answer }) => {
            messages.push(
                { role: 'user', content: question },
                { role: 'assistant', content: answer }
            );
        });

        // Add current question
        messages.push({ role: 'user', content: question });

        // Call Groq API with Llama 3.3 70B model
        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: messages,
            temperature: 0.7,
            max_tokens: 1024,
            top_p: 1,
            stream: false
        });

        const answer = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';

        console.log('[AI] Response generated successfully');
        return { answer };

    } catch (error: any) {
        console.error('[AI] Error generating response:', error);
        return {
            answer: 'Sorry, I encountered an error while processing your question. Please try again.',
            error: error.message
        };
    }
}
