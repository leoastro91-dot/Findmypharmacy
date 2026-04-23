import { PlatformSettings } from '@/domain/entities/platform-settings';

export interface PlatformSettingsRepository {
  getSettings: () => Promise<PlatformSettings>;
  updateSettings: (settings: PlatformSettings, actor: string) => Promise<PlatformSettings>;
}
