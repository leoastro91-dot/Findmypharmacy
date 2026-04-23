'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

import { PlatformSettings } from '@/domain/entities/platform-settings';
import { localeLabels } from '@/i18n';
import { apiClient } from '@/presentation/hooks/api-client';
import { useI18n } from '@/presentation/hooks/use-i18n';
import {
  DEFAULT_PLATFORM_SETTINGS,
  SUPPORTED_LANGUAGES
} from '@/shared/settings/default-platform-settings';

interface CheckboxFieldProps {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}

const CheckboxField = ({ checked, label, onChange }: CheckboxFieldProps) => (
  <label className="flex items-center gap-2 text-sm text-slate-700">
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
    {label}
  </label>
);

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const NumberField = ({ label, value, min, max, step, onChange }: NumberFieldProps) => (
  <label className="text-sm text-slate-700">
    {label}
    <input
      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
      type="number"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  </label>
);

const normalizeSettingsPayload = (settings: PlatformSettings): PlatformSettings => ({
  ...settings,
  integrationParams: {
    ...settings.integrationParams,
    externalAppBaseUrl:
      settings.integrationParams.externalAppBaseUrl &&
      settings.integrationParams.externalAppBaseUrl.trim().length > 0
        ? settings.integrationParams.externalAppBaseUrl
        : null
  }
});

export default function AdminSettingsPage() {
  const { translate } = useI18n();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);

  useEffect(() => {
    const load = async () => {
      const response = await apiClient.get<PlatformSettings>('/api/v1/admin/settings');

      if (!response.success || !response.data) {
        setError('unauthorized');
        setLoading(false);
        return;
      }

      setSettings(response.data);
      setLoading(false);
    };

    void load();
  }, []);

  const setField = <K extends keyof PlatformSettings>(key: K, value: PlatformSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const setFieldVisibility = <K extends keyof PlatformSettings['fieldVisibility']>(
    key: K,
    value: PlatformSettings['fieldVisibility'][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      fieldVisibility: { ...prev.fieldVisibility, [key]: value }
    }));
  };

  const setIntegrationParam = <K extends keyof PlatformSettings['integrationParams']>(
    key: K,
    value: PlatformSettings['integrationParams'][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      integrationParams: { ...prev.integrationParams, [key]: value }
    }));
  };

  const toggleSearchType = (mode: 'zip' | 'coords') => {
    setSettings((prev) => {
      const has = prev.enabledSearchTypes.includes(mode);
      const updated = has
        ? prev.enabledSearchTypes.filter((item) => item !== mode)
        : [...prev.enabledSearchTypes, mode];

      return {
        ...prev,
        enabledSearchTypes: updated.length > 0 ? updated : prev.enabledSearchTypes
      };
    });
  };

  const toggleLanguage = (lang: (typeof SUPPORTED_LANGUAGES)[number]) => {
    setSettings((prev) => {
      const has = prev.enabledLanguages.includes(lang);
      const updated = has
        ? prev.enabledLanguages.filter((item) => item !== lang)
        : [...prev.enabledLanguages, lang];

      return {
        ...prev,
        enabledLanguages: updated.length > 0 ? updated : prev.enabledLanguages,
        defaultLanguage: updated.includes(prev.defaultLanguage) ? prev.defaultLanguage : updated[0] ?? 'en'
      };
    });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    const response = await apiClient.put<PlatformSettings>(
      '/api/v1/admin/settings',
      normalizeSettingsPayload(settings)
    );

    setSaving(false);

    if (!response.success || !response.data) {
      setError(response.error?.message ?? 'error');
      return;
    }

    setSettings(response.data);
    setSaved(true);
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
          <h1 className="text-2xl font-bold text-slate-900">{translate('settings.title')}</h1>
          <Link href="/admin" className="text-sm font-semibold text-teal-700">
            {translate('settings.backToAdmin')}
          </Link>
        </div>

        <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
          <NumberField
            label={translate('settings.defaultSearchRadiusMiles')}
            value={settings.defaultSearchRadiusMiles}
            min={1}
            max={100}
            step={1}
            onChange={(value) => setField('defaultSearchRadiusMiles', value)}
          />

          <NumberField
            label={translate('settings.maxResults')}
            value={settings.maxResults}
            min={1}
            max={100}
            step={1}
            onChange={(value) => setField('maxResults', value)}
          />

          <NumberField
            label={translate('settings.maxDistanceMiles')}
            value={settings.maxDistanceMiles}
            min={1}
            max={250}
            step={1}
            onChange={(value) => setField('maxDistanceMiles', value)}
          />

          <label className="text-sm text-slate-700">
            {translate('settings.defaultSortOrder')}
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={settings.defaultSortOrder}
              onChange={(event) => setField('defaultSortOrder', event.target.value as PlatformSettings['defaultSortOrder'])}
            >
              <option value="score_desc">{translate('settings.sortScoreDesc')}</option>
              <option value="distance_asc">{translate('settings.sortDistanceAsc')}</option>
            </select>
          </label>

          <label className="text-sm text-slate-700">
            {translate('settings.tieBreakerRule')}
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={settings.tieBreakerRule}
              onChange={(event) => setField('tieBreakerRule', event.target.value as PlatformSettings['tieBreakerRule'])}
            >
              <option value="distance_then_quality">{translate('settings.tieDistanceThenQuality')}</option>
              <option value="quality_then_distance">{translate('settings.tieQualityThenDistance')}</option>
            </select>
          </label>

          <label className="text-sm text-slate-700">
            {translate('settings.embeddedMapBehavior')}
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={settings.embeddedMapBehavior}
              onChange={(event) =>
                setField('embeddedMapBehavior', event.target.value as PlatformSettings['embeddedMapBehavior'])
              }
            >
              <option value="enabled">{translate('settings.mapEnabled')}</option>
              <option value="lazy">{translate('settings.mapLazy')}</option>
              <option value="disabled">{translate('settings.mapDisabled')}</option>
            </select>
          </label>

          <NumberField
            label={translate('settings.distanceWeight')}
            value={settings.distanceWeight}
            min={0}
            max={1}
            step={0.01}
            onChange={(value) => setField('distanceWeight', value)}
          />

          <NumberField
            label={translate('settings.sponsorPriorityWeight')}
            value={settings.sponsorPriorityWeight}
            min={0}
            max={1}
            step={0.01}
            onChange={(value) => setField('sponsorPriorityWeight', value)}
          />

          <NumberField
            label={translate('settings.dataQualityWeight')}
            value={settings.dataQualityWeight}
            min={0}
            max={1}
            step={0.01}
            onChange={(value) => setField('dataQualityWeight', value)}
          />

          <NumberField
            label={translate('settings.sponsorInfluenceRadius')}
            value={settings.sponsorInfluenceRadius}
            min={1}
            max={100}
            step={1}
            onChange={(value) => setField('sponsorInfluenceRadius', value)}
          />

          <label className="text-sm text-slate-700 md:col-span-2">
            {translate('settings.externalAppBaseUrl')}
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              type="url"
              placeholder={translate('settings.externalAppPlaceholder')}
              value={settings.integrationParams.externalAppBaseUrl ?? ''}
              onChange={(event) => setIntegrationParam('externalAppBaseUrl', event.target.value)}
            />
          </label>

          <label className="text-sm text-slate-700">
            {translate('settings.integrationAuthMode')}
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={settings.integrationParams.authMode}
              onChange={(event) =>
                setIntegrationParam(
                  'authMode',
                  event.target.value as PlatformSettings['integrationParams']['authMode']
                )
              }
            >
              <option value="none">{translate('settings.authNone')}</option>
              <option value="api_key">{translate('settings.authApiKey')}</option>
              <option value="token">{translate('settings.authToken')}</option>
            </select>
          </label>

          <label className="text-sm text-slate-700">
            {translate('settings.integrationApiVersion')}
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={settings.integrationParams.apiVersion}
              onChange={(event) => setIntegrationParam('apiVersion', event.target.value)}
            />
          </label>

          <div className="grid gap-2 md:col-span-2 sm:grid-cols-2">
            <CheckboxField
              checked={settings.enabledSearchTypes.includes('zip')}
              label={translate('settings.enableZipSearch')}
              onChange={() => toggleSearchType('zip')}
            />
            <CheckboxField
              checked={settings.enabledSearchTypes.includes('coords')}
              label={translate('settings.enableCoordsSearch')}
              onChange={() => toggleSearchType('coords')}
            />
            <CheckboxField
              checked={settings.sponsoredEnabled}
              label={translate('settings.sponsoredEnabled')}
              onChange={(checked) => setField('sponsoredEnabled', checked)}
            />
            <CheckboxField
              checked={settings.enforceUsGeoValidation}
              label={translate('settings.enforceUsGeoValidation')}
              onChange={(checked) => setField('enforceUsGeoValidation', checked)}
            />
            <CheckboxField
              checked={settings.fieldVisibility.showPhone}
              label={translate('settings.showPhone')}
              onChange={(checked) => setFieldVisibility('showPhone', checked)}
            />
            <CheckboxField
              checked={settings.fieldVisibility.showHours}
              label={translate('settings.showHours')}
              onChange={(checked) => setFieldVisibility('showHours', checked)}
            />
            <CheckboxField
              checked={settings.fieldVisibility.showSource}
              label={translate('settings.showSource')}
              onChange={(checked) => setFieldVisibility('showSource', checked)}
            />
            <CheckboxField
              checked={settings.fieldVisibility.showSponsoredBadge}
              label={translate('settings.showSponsoredBadge')}
              onChange={(checked) => setFieldVisibility('showSponsoredBadge', checked)}
            />
            <CheckboxField
              checked={settings.integrationParams.webhookEnabled}
              label={translate('settings.webhookEnabled')}
              onChange={(checked) => setIntegrationParam('webhookEnabled', checked)}
            />
          </div>

          <label className="text-sm text-slate-700">
            {translate('settings.defaultLanguage')}
            <select
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={settings.defaultLanguage}
              onChange={(event) =>
                setField('defaultLanguage', event.target.value as PlatformSettings['defaultLanguage'])
              }
            >
              {SUPPORTED_LANGUAGES.filter((lang) => settings.enabledLanguages.includes(lang)).map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </label>

          <div className="text-sm text-slate-700">
            <p className="mb-1">{translate('settings.enabledLanguages')}</p>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <label
                  key={lang}
                  className="flex items-center gap-2 rounded-md border border-slate-300 px-2 py-1"
                >
                  <input
                    type="checkbox"
                    checked={settings.enabledLanguages.includes(lang)}
                    onChange={() => toggleLanguage(lang)}
                  />
                  {localeLabels[lang]}
                </label>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <button
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white"
              type="submit"
              disabled={saving}
            >
              {saving ? translate('settings.saving') : translate('settings.save')}
            </button>

            {saved ? <p className="mt-2 text-sm text-emerald-600">{translate('settings.saveSuccess')}</p> : null}
            {error && error !== 'unauthorized' ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
          </div>
        </form>
      </section>
    </div>
  );
}
