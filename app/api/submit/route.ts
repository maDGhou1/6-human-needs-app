import { NextResponse } from 'next/server';
import { questions } from '@/lib/questions';
import { demoStore } from '@/lib/demoStore';
import { BUDGET } from '@/types';
import type { Category } from '@/types';

const IS_DEMO = process.env.USE_DEMO_STORE === 'true';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || !body.id || !body.answers) {
    return NextResponse.json({ error: 'Missing id or answers' }, { status: 400 });
  }

  const { id, answers } = body as { id: string; answers: Record<string, number> };

  // Validate all values are integers 1–5
  for (const [key, val] of Object.entries(answers)) {
    if (!Number.isInteger(val) || val < 1 || val > 5) {
      return NextResponse.json(
        { error: `Invalid value ${val} for question ${key}` },
        { status: 400 }
      );
    }
  }

  // Validate budget is balanced
  const total = Object.values(answers).reduce((sum, v) => sum + v, 0);
  if (total !== BUDGET) {
    return NextResponse.json(
      { error: `Budget must equal ${BUDGET}, got ${total}` },
      { status: 400 }
    );
  }

  // Compute scores per category
  const scores: Partial<Record<Category, number>> = {};
  for (const q of questions) {
    const val = answers[String(q.id)] ?? 3;
    scores[q.category] = (scores[q.category] ?? 0) + val;
  }

  if (IS_DEMO) {
    demoStore.update(id, { answers, scores, completed: true });
    return NextResponse.json({ success: true });
  }

  const { createAdminClient } = await import('@/lib/supabase');
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('submissions')
    .update({ answers, scores, completed: true })
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
