import { RankingConfig } from '@/domain/entities/pharmacy';

export interface RankingConfigRepository {
  getActiveConfig: () => Promise<RankingConfig>;
  updateConfig: (config: RankingConfig, actor: string) => Promise<RankingConfig>;
}
