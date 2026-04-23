'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { apiClient } from '@/presentation/hooks/api-client';
import { useI18n } from '@/presentation/hooks/use-i18n';

interface AuditLog {
  id: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
}

interface AdminPharmacy {
  id: string;
  name: string;
  city: string;
  state: string;
  zipCode: string;
  sponsored: boolean;
  priorityScore: number;
}

export default function AdminPage() {
  const { translate } = useI18n();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditLog[]>([]);
  const [pharmacies, setPharmacies] = useState<AdminPharmacy[]>([]);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    const [auditResponse, pharmaciesResponse] = await Promise.all([
      apiClient.get<AuditLog[]>('/api/v1/admin/audit'),
      apiClient.get<AdminPharmacy[]>('/api/v1/admin/pharmacies')
    ]);

    if (!auditResponse.success || !pharmaciesResponse.success) {
      setError('unauthorized');
      setLoading(false);
      return;
    }

    setAudit(auditResponse.data ?? []);
    setPharmacies(pharmaciesResponse.data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const toggleSponsored = async (pharmacy: AdminPharmacy) => {
    const response = await apiClient.patch<AdminPharmacy>(`/api/v1/admin/pharmacies/${pharmacy.id}/sponsored`, {
      active: !pharmacy.sponsored,
      priorityScore: pharmacy.priorityScore || 0.7
    });

    if (!response.success) {
      setError(response.error?.message ?? 'error');
      return;
    }

    await loadData();
  };

  const updatePriority = (id: string, value: number) => {
    setPharmacies((prev) =>
      prev.map((item) => (item.id === id ? { ...item, priorityScore: Math.max(0, Math.min(1, value)) } : item))
    );
  };

  const onLogout = async () => {
    await apiClient.delete('/api/v1/admin/login');
    window.location.href = '/admin/login';
  };

  if (loading) {
    return <p className="text-sm text-slate-600">{translate('common.loading')}</p>;
  }

  if (error === 'unauthorized') {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-rose-600">{translate('admin.loginError')}</p>
        <Link href="/admin/login" className="mt-3 inline-block text-sm font-semibold text-teal-700">
          {translate('admin.login')}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{translate('admin.title')}</h1>
          <div className="flex items-center gap-3">
            <Link href="/admin/settings" className="text-sm font-semibold text-teal-700">
              {translate('settings.menu')}
            </Link>
            <button onClick={onLogout} className="text-sm font-semibold text-slate-700">
              {translate('admin.logout')}
            </button>
          </div>
        </div>
        <p className="text-sm text-slate-600">{translate('settings.centralizeHint')}</p>
        {error && error !== 'unauthorized' ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">{translate('admin.sponsoredTitle')}</h2>
        <div className="space-y-3">
          {pharmacies.map((pharmacy) => (
            <div
              key={pharmacy.id}
              className="flex flex-col gap-2 rounded-lg border border-slate-200 p-3 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{pharmacy.name}</p>
                <p className="text-xs text-slate-600">
                  {pharmacy.city}, {pharmacy.state} {pharmacy.zipCode}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  className="w-24 rounded-md border border-slate-300 px-2 py-1 text-sm"
                  type="number"
                  min="0"
                  max="1"
                  step="0.05"
                  value={pharmacy.priorityScore}
                  onChange={(event) => updatePriority(pharmacy.id, Number(event.target.value))}
                />
                <button
                  className="rounded-md border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700"
                  onClick={() => toggleSponsored(pharmacy)}
                  type="button"
                >
                  {pharmacy.sponsored ? translate('admin.removeSponsored') : translate('admin.markSponsored')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">{translate('admin.audit')}</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="px-2 py-2">{translate('admin.actor')}</th>
                <th className="px-2 py-2">{translate('admin.action')}</th>
                <th className="px-2 py-2">{translate('admin.date')}</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="px-2 py-2">{item.actor}</td>
                  <td className="px-2 py-2">{item.action}</td>
                  <td className="px-2 py-2">{new Date(item.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
