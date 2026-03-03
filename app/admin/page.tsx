'use client';

import { useState } from 'react';
import { CATEGORY_NAMES, CATEGORY_COLORS } from '@/types';
import type { Category } from '@/types';

interface SubmissionRow {
  id: string;
  created_at: string;
  name: string | null;
  scores: Record<Category, number> | null;
  completed: boolean;
}

const CATEGORIES: Category[] = ['certainty', 'variety', 'significance', 'love', 'growth', 'contribution'];
const MAX_SCORE = 14 * 5; // 70

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async (pw: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin', {
        headers: { Authorization: `Bearer ${pw}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unauthorized');
      setSubmissions(data.submissions);
      setAuthed(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  };

  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full">
          <h1 className="text-xl font-bold mb-4">Admin Dashboard</h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load(password)}
            placeholder="Enter admin password"
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <button
            onClick={() => load(password)}
            disabled={loading || !password}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Loading…' : 'Sign In'}
          </button>
        </div>
      </main>
    );
  }

  const completed = submissions.filter((s) => s.completed);

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-500">
              {completed.length} completed · {submissions.length} total
            </p>
          </div>
          <button
            onClick={() => load(password)}
            className="text-sm text-blue-600 hover:underline"
          >
            Refresh
          </button>
        </div>

        {completed.length === 0 ? (
          <p className="text-gray-400 text-center py-16">No completed submissions yet.</p>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left p-4 font-semibold text-gray-600 whitespace-nowrap">Name</th>
                  <th className="text-left p-4 font-semibold text-gray-600 whitespace-nowrap">Date</th>
                  {CATEGORIES.map((cat) => (
                    <th key={cat} className="text-center p-4 font-semibold text-gray-600 whitespace-nowrap">
                      {CATEGORY_NAMES[cat].split(' ')[0]}
                    </th>
                  ))}
                  <th className="text-left p-4 font-semibold text-gray-600 whitespace-nowrap">Top Need</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                {completed.map((row) => {
                  const topNeed = row.scores
                    ? (Object.entries(row.scores) as [Category, number][]).sort(
                        ([, a], [, b]) => b - a
                      )[0][0]
                    : null;

                  return (
                    <tr key={row.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-800">
                        {row.name || <span className="text-gray-400 italic">Anonymous</span>}
                      </td>
                      <td className="p-4 text-gray-500 whitespace-nowrap">
                        {new Date(row.created_at).toLocaleDateString()}
                      </td>
                      {CATEGORIES.map((cat) => {
                        const score = row.scores?.[cat] ?? 0;
                        const pct = ((score - 14) / (MAX_SCORE - 14)) * 100;
                        const isTop = cat === topNeed;
                        return (
                          <td key={cat} className="p-4 text-center">
                            <div className="flex flex-col items-center gap-1">
                              <span className={`font-bold tabular-nums ${isTop ? 'text-blue-600' : 'text-gray-700'}`}>
                                {score}
                              </span>
                              <div className="w-10 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.max(pct, 4)}%`,
                                    backgroundColor: isTop ? CATEGORY_COLORS[cat] : '#d1d5db',
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                        );
                      })}
                      <td className="p-4">
                        {topNeed && (
                          <span className="inline-block bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded-full">
                            {CATEGORY_NAMES[topNeed]}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <a
                          href={`/results/${row.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline whitespace-nowrap"
                        >
                          View →
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
