import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';

const productSchema = z.object({
  id: z.string().min(1).optional(),
  categoryId: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().default(''),
  price: z.number().min(0),
  originalPrice: z.number().min(0).nullable().optional(),
  currency: z.string().default('USD'),
  quantityLabel: z.string().default('1x'),
  badge: z.string().nullable().optional(),
  imageUrl: z.string().default('/images/rank-emblem.jpg'),
  features: z.array(z.string()).default([]),
  available: z.boolean().default(true),
  order: z.number().int().default(0),
});

export async function POST(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid product payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const id = parsed.data.id || `prod-${Date.now()}`;
  const { data, error } = await supabase
    .from('products')
    .insert({
      id,
      category_id: parsed.data.categoryId,
      slug: parsed.data.slug,
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      original_price: parsed.data.originalPrice ?? null,
      currency: parsed.data.currency,
      quantity_label: parsed.data.quantityLabel,
      badge: parsed.data.badge ?? null,
      image_url: parsed.data.imageUrl,
      features: parsed.data.features,
      available: parsed.data.available,
      display_order: parsed.data.order,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'CREATE_PRODUCT',
    entity_type: 'product',
    entity_id: id,
    details: { name: parsed.data.name },
  });

  return NextResponse.json({ product: data });
}

export async function PUT(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = productSchema.extend({ id: z.string().min(1) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid product payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('products')
    .update({
      category_id: parsed.data.categoryId,
      slug: parsed.data.slug,
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      original_price: parsed.data.originalPrice ?? null,
      currency: parsed.data.currency,
      quantity_label: parsed.data.quantityLabel,
      badge: parsed.data.badge ?? null,
      image_url: parsed.data.imageUrl,
      features: parsed.data.features,
      available: parsed.data.available,
      display_order: parsed.data.order,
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
    action: 'UPDATE_PRODUCT',
    entity_type: 'product',
    entity_id: parsed.data.id,
    details: { name: parsed.data.name },
  });

  return NextResponse.json({ product: data });
}

export async function DELETE(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing product id' }, { status: 400 });
  }

  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'DELETE_PRODUCT',
    entity_type: 'product',
    entity_id: id,
  });

  return NextResponse.json({ deleted: true });
}
