import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { AuditLogRepository } from '@/domain/repositories/audit-log-repository';
import { PharmacyCatalogRepository } from '@/domain/repositories/pharmacy-catalog-repository';
import { PlatformSettings } from '@/domain/entities/platform-settings';
import { PlatformSettingsRepository } from '@/domain/repositories/platform-settings-repository';
import { RankingConfigRepository } from '@/domain/repositories/ranking-config-repository';
import { SponsoredPlacementRepository } from '@/domain/repositories/sponsored-placement-repository';
import { AppError, APP_ERROR_CODES } from '@/shared/errors/app-error';

interface Dependencies {
  rankingConfigRepository: RankingConfigRepository;
  platformSettingsRepository: PlatformSettingsRepository;
  sponsoredPlacementRepository: SponsoredPlacementRepository;
  auditLogRepository: AuditLogRepository;
  pharmacyProvider: PharmacySearchProvider;
  pharmacyCatalogRepository: PharmacyCatalogRepository;
}

const WEIGHT_SUM_TOLERANCE = 0.0001;

export class AdminConfigService {
  constructor(private readonly deps: Dependencies) {}

  public getRankingConfig() {
    return this.deps.rankingConfigRepository.getActiveConfig();
  }

  public async updateRankingConfig(
    input: {
      distanceWeight: number;
      sponsorPriorityWeight: number;
      dataQualityWeight: number;
      sponsorInfluenceRadius: number;
    },
    actor: string
  ) {
    const total = input.distanceWeight + input.sponsorPriorityWeight + input.dataQualityWeight;

    if (Math.abs(total - 1) > WEIGHT_SUM_TOLERANCE) {
      throw new AppError(APP_ERROR_CODES.rankingWeightsMustSumToOne);
    }

    const updated = await this.deps.rankingConfigRepository.updateConfig(input, actor);
    await this.syncRankingIntoSettings(input, actor);

    await this.deps.auditLogRepository.create({
      actor,
      action: 'RANKING_CONFIG_UPDATED',
      entityType: 'RankingConfig',
      entityId: 'default',
      payload: updated
    });

    return updated;
  }

  public getSettings() {
    return this.deps.platformSettingsRepository.getSettings();
  }

  public async updateSettings(input: PlatformSettings, actor: string) {
    const updated = await this.deps.platformSettingsRepository.updateSettings(input, actor);

    await this.deps.rankingConfigRepository.updateConfig(this.extractRankingFields(updated), actor);

    await this.deps.auditLogRepository.create({
      actor,
      action: 'PLATFORM_SETTINGS_UPDATED',
      entityType: 'PlatformSettings',
      entityId: 'default',
      payload: updated
    });

    return updated;
  }

  public async setSponsoredStatus(
    pharmacyId: string,
    input: { active: boolean; priorityScore: number },
    actor: string
  ) {
    const pharmacy = await this.deps.pharmacyProvider.getById(pharmacyId);
    if (!pharmacy) {
      throw new AppError(APP_ERROR_CODES.pharmacyNotFound);
    }

    const updated = await this.deps.sponsoredPlacementRepository.upsertSponsored(
      pharmacyId,
      input.active,
      input.priorityScore,
      actor
    );

    await this.deps.auditLogRepository.create({
      actor,
      action: 'SPONSORED_STATUS_UPDATED',
      entityType: 'SponsoredPlacement',
      entityId: pharmacyId,
      payload: updated
    });

    return updated;
  }

  public getAuditLog(limit = 50) {
    return this.deps.auditLogRepository.listRecent(limit);
  }

  public listPharmacies() {
    return this.deps.pharmacyCatalogRepository.listForAdmin();
  }

  private extractRankingFields(input: {
    distanceWeight: number;
    sponsorPriorityWeight: number;
    dataQualityWeight: number;
    sponsorInfluenceRadius: number;
  }) {
    return {
      distanceWeight: input.distanceWeight,
      sponsorPriorityWeight: input.sponsorPriorityWeight,
      dataQualityWeight: input.dataQualityWeight,
      sponsorInfluenceRadius: input.sponsorInfluenceRadius
    };
  }

  private async syncRankingIntoSettings(
    rankingInput: {
      distanceWeight: number;
      sponsorPriorityWeight: number;
      dataQualityWeight: number;
      sponsorInfluenceRadius: number;
    },
    actor: string
  ) {
    const currentSettings = await this.deps.platformSettingsRepository.getSettings();

    await this.deps.platformSettingsRepository.updateSettings(
      {
        ...currentSettings,
        ...this.extractRankingFields(rankingInput)
      },
      actor
    );
  }
}
