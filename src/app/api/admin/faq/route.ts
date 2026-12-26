import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';

const faqSchema = z.object({
  id: z.string().min(1).optional(),
  question: z.string().min(1),
  answer: z.string().min(1),
  category: z.string().default('General'),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});

export async function POST(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = faqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid FAQ payload' }, { status: 400 });
  }

  const id = parsed.data.id || `faq-${Date.now()}`;
  const { data, error } = await supabase
    .from('faq_items')
    .insert({
      id,
      question: parsed.data.question,
      answer: parsed.data.answer,
      category: parsed.data.category,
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
    action: 'CREATE_FAQ',
    entity_type: 'faq_item',
    entity_id: id,
  });

  return NextResponse.json({ faq: data });
}

export async function PUT(req: NextRequest) {
  const { authorized, supabase } = await requireAdmin();
  if (!authorized || !supabase) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = faqSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid FAQ payload' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('faq_items')
    .update({
      question: parsed.data.question,
      answer: parsed.data.answer,
      category: parsed.data.category,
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

  return NextResponse.json({ faq: data });
}

export async function DELETE(req: NextRequest) {
  const { authorized, supabase } = await requireAdmin();
  if (!authorized || !supabase) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing FAQ id' }, { status: 400 });
  }

  const { error } = await supabase.from('faq_items').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
