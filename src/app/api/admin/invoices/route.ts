import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';

const updateInvoiceSchema = z.object({
  id: z.string().uuid(),
  status: z.enum([
    'Generated',
    'Awaiting Discord Support',
    'Pending',
    'Approved',
    'Rejected',
    'Delivered',
  ]),
  internalNotes: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const { authorized, supabase } = await requireAdmin();
  if (!authorized || !supabase) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const search = req.nextUrl.searchParams.get('q')?.trim().toLowerCase() || '';
  const status = req.nextUrl.searchParams.get('status') || '';
  const category = req.nextUrl.searchParams.get('category') || '';

  let query = supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);
  if (category) query = query.eq('product_category', category);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const filtered = (data || []).filter((row) => {
    if (!search) return true;
    return (
      row.invoice_code?.toLowerCase().includes(search) ||
      row.minecraft_username?.toLowerCase().includes(search) ||
      row.customer_email?.toLowerCase().includes(search) ||
      row.product_name?.toLowerCase().includes(search)
    );
  });

  return NextResponse.json({
    invoices: filtered.map((row) => ({
      id: row.id,
      invoiceCode: row.invoice_code,
      userId: row.user_id,
      customerEmail: row.customer_email,
      minecraftUsername: row.minecraft_username,
      edition: row.edition,
      productId: row.product_id,
      productName: row.product_name,
      productCategory: row.product_category,
      unitPrice: Number(row.unit_price),
      quantity: Number(row.quantity),
      totalAmount: Number(row.total_amount),
      currency: row.currency,
      status: row.status,
      internalNotes: row.internal_notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
  });
}

export async function PATCH(req: NextRequest) {
  const { authorized, supabase, user } = await requireAdmin();
  if (!authorized || !supabase || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateInvoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid invoice update', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('invoices')
    .update({
      status: parsed.data.status,
      internal_notes: parsed.data.internalNotes ?? null,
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
    action: 'UPDATE_INVOICE_STATUS',
    entity_type: 'invoice',
    entity_id: data.invoice_code,
    details: { status: parsed.data.status },
  });

  return NextResponse.json({ invoice: data });
}
