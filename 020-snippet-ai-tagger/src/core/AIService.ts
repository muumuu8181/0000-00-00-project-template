import OpenAI from 'openai';
import { IAIService } from './types';

export class AIService implements IAIService {
    private openai: OpenAI;

    constructor(apiKey: string, openaiInstance?: OpenAI) {
        this.openai = openaiInstance || new OpenAI({
            apiKey: apiKey,
        });
    }

    async generateTags(content: string): Promise<string[]> {
        try {
            const completion = await this.openai.chat.completions.create({
                messages: [
                    { role: "system", content: "You are a helpful assistant that generates tags for code snippets. Return only a comma-separated list of tags." },
                    { role: "user", content: `Generate 3-5 relevant tags for the following code:\n\n${content}` }
                ],
                model: "gpt-3.5-turbo",
            });

            const tagsText = completion.choices[0]?.message?.content || "";
            return tagsText.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
        } catch (error: any) {
            console.error("Error generating tags:", error);
            // Fallback or rethrow depending on strategy.
            // For this exercise, we rethrow to let the caller handle it or see the failure.
            throw new Error(`AI Service Error: ${error.message}`);
        }
    }

    async generateEmbedding(text: string): Promise<number[]> {
        try {
            const response = await this.openai.embeddings.create({
                model: "text-embedding-ada-002",
                input: text,
            });
            return response.data[0].embedding;
        } catch (error: any) {
             console.error("Error generating embedding:", error);
             throw new Error(`AI Service Error: ${error.message}`);
        }
    }
}
