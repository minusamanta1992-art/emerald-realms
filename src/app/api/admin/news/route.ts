import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';

const newsSchema = z.object({
  id: z.string().min(1).optional(),
  title: z.string().min(1),
  summary: z.string().default(''),
  content: z.string().default(''),
  category: z.string().default('Announcement'),
  imageUrl: z.string().nullable().optional(),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});

export async function POST(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = newsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid news payload' }, { status: 400 });
  }

  const id = parsed.data.id || `news-${Date.now()}`;
  const { data, error } = await supabase
    .from('news_posts')
    .insert({
      id,
      title: parsed.data.title,
      summary: parsed.data.summary,
      content: parsed.data.content,
      category: parsed.data.category,
      image_url: parsed.data.imageUrl ?? null,
      published: parsed.data.published,
      display_order: parsed.data.order,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'CREATE_NEWS',
    entity_type: 'news_post',
    entity_id: id,
    details: { title: parsed.data.title },
  });

  return NextResponse.json({ post: data });
}

export async function PUT(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = newsSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid news payload' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('news_posts')
    .update({
      title: parsed.data.title,
      summary: parsed.data.summary,
      content: parsed.data.content,
      category: parsed.data.category,
      image_url: parsed.data.imageUrl ?? null,
      published: parsed.data.published,
      display_order: parsed.data.order,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ post: data });
}

export async function DELETE(req: NextRequest) {
  const { authorized, supabase } = await requireAdmin();
  if (!authorized || !supabase) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing news id' }, { status: 400 });
  }

  const { error } = await supabase.from('news_posts').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
