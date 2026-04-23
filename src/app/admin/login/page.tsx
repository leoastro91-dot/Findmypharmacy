'use client';

import { FormEvent, useState } from 'react';

import { useI18n } from '@/presentation/hooks/use-i18n';
import { apiClient } from '@/presentation/hooks/api-client';

export default function AdminLoginPage() {
  const { translate } = useI18n();
  const [email, setEmail] = useState('admin@findmypharmacy.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const response = await apiClient.post('/api/v1/admin/login', {
      email,
      password
    });

    if (!response.success) {
      setError(translate('admin.loginError'));
      return;
    }

    window.location.href = '/admin';
  };

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">{translate('admin.loginTitle')}</h1>

      <form className="space-y-3" onSubmit={onSubmit}>
        <label className="block text-sm text-slate-700">
          {translate('admin.email')}
          <input
            type="email"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="block text-sm text-slate-700">
          {translate('admin.password')}
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        <button className="w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white" type="submit">
          {translate('admin.login')}
        </button>
      </form>

      {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
    </section>
  );
}
