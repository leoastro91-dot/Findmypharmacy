import { env } from '@/config/env';
import { GeminiProvider } from '@/providers/llm/GeminiProvider';
import { LLMGenerateInput, LLMProvider } from '@/providers/llm/LLMProvider';
import { OpenAIProvider } from '@/providers/llm/OpenAIProvider';

export class LLMService {
  private readonly provider: LLMProvider | null;

  constructor() {
    this.provider = this.resolveProvider(env.LLM_PROVIDER);
  }

  public async generateText(input: LLMGenerateInput): Promise<string> {
    if (!this.provider) {
      throw new Error('LLM provider is disabled.');
    }

    return this.provider.generateText(input);
  }

  public getProviderName(): string {
    return this.provider?.providerName ?? 'none';
  }

  private resolveProvider(provider: 'openai' | 'gemini' | 'none'): LLMProvider | null {
    if (provider === 'openai') {
      return new OpenAIProvider();
    }

    if (provider === 'gemini') {
      return new GeminiProvider();
    }

    return null;
  }
}
