import { describe, expect, it } from 'vitest';

import { RankingEngine } from '@/domain/services/ranking-engine';

describe('RankingEngine', () => {
  it('prioritizes close pharmacies while allowing sponsor boost within logical radius', () => {
    const engine = new RankingEngine();

    const config = {
      distanceWeight: 0.6,
      sponsorPriorityWeight: 0.25,
      dataQualityWeight: 0.15,
      sponsorInfluenceRadius: 15
    };

    const nearby = engine.calculateScore({
      distanceMiles: 1.2,
      sponsorPriority: 0,
      dataQualityScore: 0.8,
      config
    });

    const sponsoredWithinRadius = engine.calculateScore({
      distanceMiles: 6,
      sponsorPriority: 0.9,
      dataQualityScore: 0.9,
      config
    });

    const farSponsoredOutsideRadius = engine.calculateScore({
      distanceMiles: 20,
      sponsorPriority: 1,
      dataQualityScore: 1,
      config
    });

    expect(sponsoredWithinRadius.finalScore).toBeGreaterThan(farSponsoredOutsideRadius.finalScore);
    expect(nearby.finalScore).toBeGreaterThan(farSponsoredOutsideRadius.finalScore);
  });
});
