import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';

const categorySchema = z.object({
  id: z.string().min(1).optional(),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(''),
  imageUrl: z.string().default('/images/rank-emblem.jpg'),
  styleVariant: z.enum(['ranks', 'coins', 'crates']).default('ranks'),
  order: z.number().int().default(0),
  enabled: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid category payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const id = parsed.data.id || `cat-${Date.now()}`;
  const { data, error } = await supabase
    .from('categories')
    .insert({
      id,
      slug: parsed.data.slug,
      name: parsed.data.name,
      description: parsed.data.description,
      image_url: parsed.data.imageUrl,
      style_variant: parsed.data.styleVariant,
      display_order: parsed.data.order,
      enabled: parsed.data.enabled,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'CREATE_CATEGORY',
    entity_type: 'category',
    entity_id: id,
    details: { name: parsed.data.name },
  });

  return NextResponse.json({ category: data });
}

export async function PUT(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = categorySchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid category payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('categories')
    .update({
      slug: parsed.data.slug,
      name: parsed.data.name,
      description: parsed.data.description,
      image_url: parsed.data.imageUrl,
      style_variant: parsed.data.styleVariant,
      display_order: parsed.data.order,
      enabled: parsed.data.enabled,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'UPDATE_CATEGORY',
    entity_type: 'category',
    entity_id: parsed.data.id,
    details: { name: parsed.data.name },
  });

  return NextResponse.json({ category: data });
}

export async function DELETE(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing category id' }, { status: 400 });
  }

  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'DELETE_CATEGORY',
    entity_type: 'category',
    entity_id: id,
  });

  return NextResponse.json({ deleted: true });
}
