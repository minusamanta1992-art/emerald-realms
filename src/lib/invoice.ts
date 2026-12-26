import type { InvoiceRecord, MinecraftEdition } from '@/types';

export function generateInvoiceCode(): string {
  const now = new Date();
  const datePart = `${now.getFullYear().toString().slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `ER-${datePart}-${randomPart}`;
}

export function formatInvoiceForDiscord(
  invoice: Pick<
    InvoiceRecord,
    | 'invoiceCode'
    | 'productName'
    | 'productId'
    | 'productCategory'
    | 'unitPrice'
    | 'quantity'
    | 'totalAmount'
    | 'currency'
    | 'minecraftUsername'
    | 'edition'
    | 'customerEmail'
    | 'createdAt'
    | 'status'
  >,
  serverName = 'Emerald Realms'
): string {
  const dateStr = new Date(invoice.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const lines = [
    `========================================`,
    `   ${serverName.toUpperCase()} — STORE PURCHASE INVOICE`,
    `========================================`,
    `Invoice ID:         ${invoice.invoiceCode}`,
    `Status:             ${invoice.status}`,
    `Created At:         ${dateStr}`,
    `----------------------------------------`,
    `Product:            ${invoice.productName}`,
    `Product ID:         ${invoice.productId}`,
    `Category:           ${invoice.productCategory}`,
    `Unit Price:         $${invoice.unitPrice.toFixed(2)} ${invoice.currency}`,
    `Quantity:           ${invoice.quantity}`,
    `Total Amount:       $${invoice.totalAmount.toFixed(2)} ${invoice.currency}`,
    `----------------------------------------`,
    `Minecraft Username: ${invoice.minecraftUsername}`,
    `Edition:            ${invoice.edition}`,
    ...(invoice.customerEmail
      ? [`Customer Account:   ${invoice.customerEmail}`]
      : []),
    `========================================`,
    `Please paste this invoice in a Discord purchase ticket.`,
    `Note: An invoice is a purchase request, not proof of payment.`,
  ];

  return lines.join('\n');
}

export function isValidMinecraftUsername(
  username: string,
  edition: MinecraftEdition
): boolean {
  const trimmed = username.trim();
  if (edition === 'Java Edition') {
    return /^[a-zA-Z0-9_]{3,16}$/.test(trimmed);
  }
  // Bedrock gamertags can be 3-16 chars with spaces/alphanumerics
  return trimmed.length >= 3 && trimmed.length <= 20;
}
