export interface IntegrationProvider {
  publishEvent: (eventName: string, payload: Record<string, unknown>) => Promise<void>;
  healthCheck: () => Promise<{ ok: boolean; provider: string }>;
}
