export interface AiEnrichmentProvider {
  enrichStructuredPayload: <T extends Record<string, unknown>>(payload: T) => Promise<T>;
}
