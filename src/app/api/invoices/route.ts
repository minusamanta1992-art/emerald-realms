import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSiteData } from '@/lib/data';
import { generateInvoiceCode } from '@/lib/invoice';
import { getAuthenticatedProfile } from '@/lib/auth';
import type { InvoiceRecord } from '@/types';

const createInvoiceSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99).default(1),
  minecraftUsername: z.string().trim().min(3).max(20),
  edition: z.enum(['Java Edition', 'Bedrock Edition']),
  status: z
    .enum(['Generated', 'Awaiting Discord Support'])
    .default('Awaiting Discord Support'),
});

export async function GET() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) {
    return NextResponse.json({ invoices: [] });
  }

  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const invoices: InvoiceRecord[] = (data || []).map((row) => ({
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
  }));

  return NextResponse.json({ invoices });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createInvoiceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid invoice request', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { storeConfig } = await getSiteData();
    const product = storeConfig.products.find(
      (p) => p.id === parsed.data.productId
    );

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (!product.available) {
      return NextResponse.json(
        { error: 'This product is currently unavailable' },
        { status: 400 }
      );
    }

    const category = storeConfig.categories.find(
      (c) => c.id === product.categoryId
    );

    const unitPrice = Number(product.price);
    const totalAmount = Number((unitPrice * parsed.data.quantity).toFixed(2));
    const invoiceCode = generateInvoiceCode();
    const nowIso = new Date().toISOString();

    const { supabase, user } = await getAuthenticatedProfile();

    const fallbackInvoice: InvoiceRecord = {
      id: crypto.randomUUID(),
      invoiceCode,
      userId: user?.id ?? null,
      customerEmail: user?.email ?? null,
      minecraftUsername: parsed.data.minecraftUsername,
      edition: parsed.data.edition,
      productId: product.id,
      productName: product.name,
      productCategory: category?.name ?? 'Store',
      unitPrice,
      quantity: parsed.data.quantity,
      totalAmount,
      currency: product.currency || 'USD',
      status: parsed.data.status,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (!supabase) {
      return NextResponse.json({
        invoice: fallbackInvoice,
        persisted: false,
      });
    }

    const { data, error } = await supabase
      .from('invoices')
      .insert({
        invoice_code: invoiceCode,
        user_id: user?.id ?? null,
        customer_email: user?.email ?? null,
        minecraft_username: parsed.data.minecraftUsername,
        edition: parsed.data.edition,
        product_id: product.id,
        product_name: product.name,
        product_category: category?.name ?? 'Store',
        unit_price: unitPrice,
        quantity: parsed.data.quantity,
        total_amount: totalAmount,
        currency: product.currency || 'USD',
        status: parsed.data.status,
      })
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json({
        invoice: fallbackInvoice,
        persisted: false,
      });
    }

    const saved: InvoiceRecord = {
      id: data.id,
      invoiceCode: data.invoice_code,
      userId: data.user_id,
      customerEmail: data.customer_email,
      minecraftUsername: data.minecraft_username,
      edition: data.edition,
      productId: data.product_id,
      productName: data.product_name,
      productCategory: data.product_category,
      unitPrice: Number(data.unit_price),
      quantity: Number(data.quantity),
      totalAmount: Number(data.total_amount),
      currency: data.currency,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    return NextResponse.json({ invoice: saved, persisted: true });
  } catch {
    return NextResponse.json(
      { error: 'Failed to generate invoice' },
      { status: 500 }
    );
  }
}
