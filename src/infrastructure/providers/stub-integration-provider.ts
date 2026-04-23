import { IntegrationProvider } from '@/domain/providers/integration-provider';

export class StubIntegrationProvider implements IntegrationProvider {
  public async publishEvent(_eventName: string, _payload: Record<string, unknown>) {
    return;
  }

  public async healthCheck() {
    return {
      ok: true,
      provider: 'stub-integration'
    };
  }
}
