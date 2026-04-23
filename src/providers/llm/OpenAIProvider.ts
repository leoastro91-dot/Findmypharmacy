import { env } from '@/config/env';
import { LLMGenerateInput, LLMProvider } from '@/providers/llm/LLMProvider';

interface OpenAIResponse {
  output?: Array<{
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
}

export class OpenAIProvider implements LLMProvider {
  public readonly providerName = 'openai' as const;

  public async generateText(input: LLMGenerateInput): Promise<string> {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        input: input.prompt,
        instructions: input.systemInstruction
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`OpenAI request failed: ${response.status} ${errorBody}`);
    }

    const payload = (await response.json()) as OpenAIResponse;
    const text = payload.output?.[0]?.content?.find((item) => item.type === 'output_text')?.text;

    if (!text) {
      throw new Error('OpenAI response did not include output text.');
    }

    return text;
  }
}
