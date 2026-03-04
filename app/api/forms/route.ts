import { NextResponse } from 'next/server';
import { questions } from '@/lib/questions';
import { questionsBG } from '@/lib/questionsBG';
import { shuffleWithSeed, idToSeed } from '@/lib/shuffle';
import { demoStore } from '@/lib/demoStore';
import type { Lang } from '@/types';

const IS_DEMO = process.env.USE_DEMO_STORE === 'true';

function generateId(length = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < length; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : null;
  const lang: Lang = body.lang === 'bg' ? 'bg' : 'en';

  const questionSet = lang === 'bg' ? questionsBG : questions;

  const id = generateId(8);
  const seed = idToSeed(id);
  const shuffleOrder = shuffleWithSeed(questionSet.map((q) => q.id), seed);

  const record = { id, name, lang, shuffle_order: shuffleOrder, completed: false, answers: null, scores: null };

  if (IS_DEMO) {
    demoStore.insert(record);
    return NextResponse.json({ id });
  }

  const { createAdminClient } = await import('@/lib/supabase');
  const supabase = createAdminClient();
  const { error } = await supabase.from('submissions').insert(record);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id });
}
