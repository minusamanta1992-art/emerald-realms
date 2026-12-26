import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';

const settingsSchema = z.object({
  key: z.enum(['site_config', 'navigation_config', 'features_config']),
  value: z.record(z.string(), z.unknown()),
});

export async function PUT(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid settings payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { error } = await supabase.from('site_settings').upsert({
    key: parsed.data.key,
    value: parsed.data.value,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'UPDATE_SETTINGS',
    entity_type: 'site_settings',
    entity_id: parsed.data.key,
  });

  return NextResponse.json({ saved: true });
}
