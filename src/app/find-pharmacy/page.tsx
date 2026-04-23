'use client';

import { PharmacyResults } from '@/presentation/components/pharmacy-results';
import { SearchPanel } from '@/presentation/components/search-panel';

export default function FindPharmacyPage() {
  return (
    <div className="space-y-6">
      <SearchPanel />
      <PharmacyResults />
    </div>
  );
}
