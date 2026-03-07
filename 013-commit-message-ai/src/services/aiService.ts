import { Configuration, OpenAIApi, CreateChatCompletionRequest } from "openai";
import { ConfigurationService } from "./configService";

export interface IOpenAIApi {
    createChatCompletion(createChatCompletionRequest: CreateChatCompletionRequest, options?: any): Promise<any>;
}

export class DefaultOpenAIFactory {
    create(apiKey: string): IOpenAIApi {
        const configuration = new Configuration({ apiKey });
        return new OpenAIApi(configuration);
    }
}

export class AIService {
    constructor(
        private configService: ConfigurationService,
        private openAIFactory: DefaultOpenAIFactory = new DefaultOpenAIFactory()
    ) {}

    async generateCommitMessage(diff: string): Promise<string> {
        const apiKey = this.configService.getApiKey();
        if (!apiKey) {
            throw new Error("OpenAI API Key is not configured.");
        }

        const openai = this.openAIFactory.create(apiKey);
        const template = this.configService.getTemplate();
        const model = this.configService.getModel();

        try {
            const completion = await openai.createChatCompletion({
                model: model,
                messages: [
                    { role: "system", content: template },
                    { role: "user", content: diff }
                ],
                temperature: 0.7,
            });

            const message = completion.data.choices[0]?.message?.content;
            if (!message) {
                throw new Error("No message generated.");
            }
            return message.trim();
        } catch (error: any) {
             throw new Error(`AI generation failed: ${error.message}`);
        }
    }
}
