export interface IntegrationEventPublisher {
  publish: (eventName: string, payload: Record<string, unknown>) => Promise<void>;
}
