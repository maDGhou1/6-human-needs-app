'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Lang } from '@/types';

export default function Home() {
  const [name, setName] = useState('');
  const [lang, setLang] = useState<Lang>('en');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const start = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create form');
      router.push(`/form/${data.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setLoading(false);
    }
  };

  const isBG = lang === 'bg';

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          {isBG ? '6 Човешки потребности' : '6 Human Needs'}
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          {isBG
            ? 'Оцени 30 твърдения за себе си от 1 до 5. Имаш фиксиран бюджет от точки — ако оцениш нещо по-високо, трябва да оцениш нещо друго по-ниско.'
            : 'Rate 84 statements about yourself on a scale of 1 to 5. You have a fixed budget of points — if you rate something higher, you must rate something else lower. This reveals what truly matters most to you.'}
        </p>

        {/* Language selector */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {isBG ? 'Език' : 'Language'}
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setLang('en')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                lang === 'en'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
              }`}
            >
              🇬🇧 English
              <span className="block text-xs font-normal opacity-75">84 questions</span>
            </button>
            <button
              onClick={() => setLang('bg')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                lang === 'bg'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
              }`}
            >
              🇧🇬 Български
              <span className="block text-xs font-normal opacity-75">30 въпроса</span>
            </button>
          </div>
        </div>

        {/* Name input */}
        <div className="mb-5">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            {isBG ? 'Твоето име' : 'Your name'}{' '}
            <span className="text-gray-400">{isBG ? '(по желание)' : '(optional)'}</span>
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && start()}
            placeholder={isBG ? 'Въведи своето име...' : 'Enter your name...'}
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

        <button
          onClick={start}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading
            ? (isBG ? 'Зареждане…' : 'Starting…')
            : (isBG ? 'Започни →' : 'Start Assessment →')}
        </button>

        <p className="text-xs text-gray-400 mt-4 text-center">
          {isBG
            ? 'Около 5 минути · Без регистрация'
            : 'Takes about 10–15 minutes · No account needed'}
        </p>
      </div>
    </main>
  );
}
