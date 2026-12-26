import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  const { authorized, supabase } = await requireAdmin();
  if (!authorized || !supabase) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const [
    productsRes,
    categoriesRes,
    invoicesRes,
    customersRes,
    activityRes,
  ] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('invoices').select('status'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(12),
  ]);

  const invoiceRows = invoicesRes.data || [];
  const totalInvoices = invoiceRows.length;
  const pendingInvoices = invoiceRows.filter(
    (i) =>
      i.status === 'Pending' ||
      i.status === 'Generated' ||
      i.status === 'Awaiting Discord Support'
  ).length;
  const approvedInvoices = invoiceRows.filter(
    (i) => i.status === 'Approved'
  ).length;
  const deliveredInvoices = invoiceRows.filter(
    (i) => i.status === 'Delivered'
  ).length;

  return NextResponse.json({
    stats: {
      totalProducts: productsRes.count ?? 0,
      totalCategories: categoriesRes.count ?? 0,
      totalInvoices,
      pendingInvoices,
      approvedInvoices,
      deliveredInvoices,
      totalCustomers: customersRes.count ?? 0,
    },
    recentActivity: activityRes.data || [],
  });
}
