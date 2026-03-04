import { questions } from '@/lib/questions';
import { questionsBG } from '@/lib/questionsBG';
import { shuffleWithSeed, idToSeed } from '@/lib/shuffle';
import { demoStore } from '@/lib/demoStore';
import FormClient from './FormClient';
import Link from 'next/link';
import type { Lang } from '@/types';
import { DEFAULT_SLIDER } from '@/types';

const IS_DEMO = process.env.USE_DEMO_STORE === 'true';

interface Props {
  params: { id: string };
}

export default async function FormPage({ params }: Props) {
  let data: { id: string; name: string | null; completed: boolean; shuffle_order: number[] | null; lang?: Lang | null } | null = null;

  if (IS_DEMO) {
    data = demoStore.getById(params.id);
  } else {
    const { supabase } = await import('@/lib/supabase');
    const result = await supabase
      .from('submissions')
      .select('id, name, completed, shuffle_order, lang')
      .eq('id', params.id)
      .single();
    data = result.data;
  }

  if (!data) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-gray-500 mb-4">This form link is not valid.</p>
          <Link href="/" className="text-blue-600 underline">
            Start a new assessment
          </Link>
        </div>
      </main>
    );
  }

  if (data.completed) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <p className="text-gray-700 mb-4">This assessment has already been submitted.</p>
          <Link
            href={`/results/${data.id}`}
            className="inline-block bg-blue-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-blue-700"
          >
            View Results →
          </Link>
        </div>
      </main>
    );
  }

  const lang: Lang = data.lang === 'bg' ? 'bg' : 'en';
  const questionSet = lang === 'bg' ? questionsBG : questions;
  const budget = questionSet.length * DEFAULT_SLIDER;

  // Use stored shuffle order, or regenerate deterministically from the ID
  const shuffleOrder: number[] =
    data.shuffle_order ?? shuffleWithSeed(questionSet.map((q) => q.id), idToSeed(params.id));

  const shuffledQuestions = shuffleOrder
    .map((id: number) => questionSet.find((q) => q.id === id))
    .filter(Boolean) as typeof questionSet;

  return (
    <FormClient
      formId={data.id}
      respondentName={data.name}
      questions={shuffledQuestions}
      budget={budget}
      lang={lang}
    />
  );
}
