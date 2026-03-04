import Link from 'next/link';
import { CATEGORY_NAMES, CATEGORY_NAMES_BG, CATEGORY_COLORS } from '@/types';
import type { Category } from '@/types';
import { demoStore } from '@/lib/demoStore';

const IS_DEMO = process.env.USE_DEMO_STORE === 'true';

// Questions per category: EN = 14, BG = 5
const QUESTIONS_PER_CAT: Record<string, number> = { en: 14, bg: 5 };

interface Props {
  params: { id: string };
}

export default async function ResultsPage({ params }: Props) {
  let data: {
    id: string;
    name: string | null;
    scores: Record<string, number> | null;
    completed: boolean;
    lang?: string | null;
  } | null = null;

  if (IS_DEMO) {
    data = demoStore.getById(params.id);
  } else {
    const { supabase } = await import('@/lib/supabase');
    const result = await supabase
      .from('submissions')
      .select('id, name, scores, completed, created_at, lang')
      .eq('id', params.id)
      .single();
    data = result.data;
  }

  if (!data || !data.completed || !data.scores) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Results not found or assessment not completed yet.</p>
          <Link href="/" className="text-blue-600 underline">
            Start a new assessment
          </Link>
        </div>
      </main>
    );
  }

  const lang = data.lang === 'bg' ? 'bg' : 'en';
  const isBG = lang === 'bg';
  const qPerCat = QUESTIONS_PER_CAT[lang] ?? 14;
  const MAX_CATEGORY_SCORE = qPerCat * 5;
  const MIN_CATEGORY_SCORE = qPerCat * 1;
  const catNames = isBG ? CATEGORY_NAMES_BG : CATEGORY_NAMES;

  const scores = data.scores as Record<Category, number>;

  // Sort categories by score descending
  const sorted = (Object.entries(scores) as [Category, number][]).sort(
    ([, a], [, b]) => b - a
  );

  const topNeed = sorted[0][0];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          {data.name
            ? (isBG ? `Резултати на ${data.name}` : `${data.name}'s Results`)
            : (isBG ? 'Твоите резултати' : 'Your Results')}
        </h1>
        <p className="text-sm text-gray-500 mb-2">
          {isBG ? 'Твоята основна потребност е:' : 'Your primary human need is:'}{' '}
          <span className="font-semibold text-gray-900">
            {catNames[topNeed]}
          </span>
        </p>
        <p className="text-xs text-gray-400 mb-8">
          {isBG
            ? 'Резултатите отразяват относителните приоритети в рамките на фиксиран бюджет — по-висок резултат означава по-силна потребност.'
            : 'Scores reflect relative priorities within a fixed budget — higher scores indicate stronger need.'}
        </p>

        <div className="space-y-4">
          {sorted.map(([category, score], rank) => {
            const percentage = ((score - MIN_CATEGORY_SCORE) / (MAX_CATEGORY_SCORE - MIN_CATEGORY_SCORE)) * 100;
            const color = CATEGORY_COLORS[category];

            return (
              <div key={category} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 w-4">#{rank + 1}</span>
                    <span className="text-sm font-semibold text-gray-800">
                      {catNames[category]}
                    </span>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-gray-700">
                    {score} <span className="text-gray-400 font-normal text-xs">/ {MAX_CATEGORY_SCORE}</span>
                  </span>
                </div>

                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.max(percentage, 2)}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100">
          <h2 className="text-sm font-semibold text-blue-900 mb-1">
            {isBG ? 'Какво означава това?' : 'What does this mean?'}
          </h2>
          <p className="text-xs text-blue-700 leading-relaxed">
            {isBG
              ? 'Моделът на 6-те човешки потребности (Робинс / Маданес) идентифицира основните потребности, които движат човешкото поведение. Потребността с най-висок резултат е тази, която най-силно оформя твоите решения и ценности. По-ниско наредените потребности също присъстват — просто изискват по-малко активно внимание в момента.'
              : 'The 6 Human Needs framework (Robbins / Madanes) identifies the core needs that drive human behaviour. Your highest-scoring need is likely the one that shapes your decisions and values most strongly. Needs ranked lower are still present — they just require less active attention right now.'}
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm text-blue-600 underline hover:text-blue-800"
          >
            {isBG ? 'Започни нова оценка' : 'Take a new assessment'}
          </Link>
        </div>
      </div>
    </main>
  );
}
