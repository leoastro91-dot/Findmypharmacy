export interface LLMGenerateInput {
  prompt: string;
  systemInstruction?: string;
}

export interface LLMProvider {
  readonly providerName: 'openai' | 'gemini';
  generateText: (input: LLMGenerateInput) => Promise<string>;
}
