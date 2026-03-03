import { NextResponse } from 'next/server';
import { demoStore } from '@/lib/demoStore';

const IS_DEMO = process.env.USE_DEMO_STORE === 'true';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization') ?? '';
  const password = authHeader.replace('Bearer ', '');

  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (IS_DEMO) {
    return NextResponse.json({ submissions: demoStore.getAll() });
  }

  const { createAdminClient } = await import('@/lib/supabase');
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('submissions')
    .select('id, created_at, name, scores, completed')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ submissions: data });
}
