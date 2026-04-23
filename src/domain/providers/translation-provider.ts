export interface TranslationProvider {
  translateText: (input: { text: string; sourceLocale: string; targetLocale: string }) => Promise<string>;
}
