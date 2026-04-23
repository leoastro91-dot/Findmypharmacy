import { PharmacySearchCandidate, RankingConfig } from '@/domain/entities/pharmacy';
import { DefaultSortOrder, TieBreakerRule } from '@/domain/entities/platform-settings';

interface RankingInput {
  distanceMiles: number;
  sponsorPriority: number;
  dataQualityScore: number;
  config: RankingConfig;
}

const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

export class RankingEngine {
  public calculateScore(input: RankingInput): {
    distanceScore: number;
    sponsorPriorityScore: number;
    finalScore: number;
  } {
    const distanceScore = clamp(1 - input.distanceMiles / 30, 0, 1);
    const sponsorPriorityScore =
      input.distanceMiles <= input.config.sponsorInfluenceRadius
        ? clamp(input.sponsorPriority, 0, 1)
        : 0;

    const finalScore =
      input.config.distanceWeight * distanceScore +
      input.config.sponsorPriorityWeight * sponsorPriorityScore +
      input.config.dataQualityWeight * clamp(input.dataQualityScore, 0, 1);

    return {
      distanceScore,
      sponsorPriorityScore,
      finalScore
    };
  }

  public sort(
    candidates: PharmacySearchCandidate[],
    options?: {
      defaultSortOrder: DefaultSortOrder;
      tieBreakerRule: TieBreakerRule;
    }
  ): PharmacySearchCandidate[] {
    const defaultSortOrder = options?.defaultSortOrder ?? 'score_desc';
    const tieBreakerRule = options?.tieBreakerRule ?? 'distance_then_quality';

    return [...candidates].sort((a, b) => {
      if (defaultSortOrder === 'distance_asc' && a.distanceMiles !== b.distanceMiles) {
        return a.distanceMiles - b.distanceMiles;
      }

      if (defaultSortOrder === 'score_desc' && b.finalScore !== a.finalScore) {
        return b.finalScore - a.finalScore;
      }

      if (tieBreakerRule === 'quality_then_distance') {
        if (b.dataQualityScore !== a.dataQualityScore) {
          return b.dataQualityScore - a.dataQualityScore;
        }
        return a.distanceMiles - b.distanceMiles;
      }

      if (a.distanceMiles !== b.distanceMiles) {
        return a.distanceMiles - b.distanceMiles;
      }

      return b.dataQualityScore - a.dataQualityScore;
    });
  }
}
