/**
 * Invoice / receipt PDF (A4) rendered with pdf-lib on the server (runs on Cloudflare Workers).
 * Type: Archivo subsets with ₹. Colours: navy ink, ProjectKaro blue, one green for "Paid".
 * No GST content: ProjectKaro issues plain invoices; the Udyam number is shown in the footer.
 */
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { ARCHIVO_DISPLAY, ARCHIVO_REGULAR, ARCHIVO_SEMIBOLD, LOGO_PNG } from "./invoice-assets";

export const STUDIO = {
  name: "ProjectKaro",
  address: ["Hyderabad, Telangana", "India"],
  email: "contact@projectkaro.com",
  phone: "+91 73969 91624",
  web: "projectkaro.com",
  udyam: "UDYAM-TS-12-0052800",
};

export interface InvoicePayment {
  id: string; // Cashfree payment ID
  time: string; // ISO
  method: string; // plain label, e.g. "UPI", "Netbanking (HDFC Bank)"
  amount: number;
}

export interface InvoiceData {
  kind: "invoice" | "receipt";
  number: string;
  issuedAt: string; // ISO
  linkId: string;
  customer: { name: string; email?: string; phone?: string };
  description: string;
  total: number;
  paidTotal: number;
  /** For receipts: the amount received in this payment. */
  paidNow?: number;
  payments: InvoicePayment[];
  /** Manual documents (issued from admin): several line items, due date, free-text notes. */
  items?: InvoiceItem[];
  dueDate?: string; // ISO
  reference?: string; // shown instead of the payment-link ID
  againstInvoice?: string; // receipts recorded against a hand-issued invoice
  notes?: string;
  manual?: boolean;
}

export interface InvoiceItem {
  description: string;
  qty: number;
  rate: number;
}

const INK = rgb(0.063, 0.129, 0.247); // #10213F
const SOFT = rgb(0.294, 0.345, 0.455); // #4B5874
const MUTED = rgb(0.4, 0.447, 0.549); // #66728C
const LINE = rgb(0.859, 0.89, 0.945); // #DBE3F1
const BLUE = rgb(0.118, 0.337, 0.91); // #1E56E8
const TINT = rgb(0.929, 0.949, 0.996); // #EDF2FE
const GREEN = rgb(0.071, 0.549, 0.29); // #128C4A
const GREEN_TINT = rgb(0.925, 0.973, 0.945);

const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export function inr(n: number): string {
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function istDate(iso: string, withTime = false): string {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hour12: true } : {}),
  });
}

/** Wrap text to a width; returns lines. */
function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(test, size) <= width) line = test;
    else {
      if (line) lines.push(line);
      // hard-break very long words (e.g. IDs)
      let word = w;
      while (font.widthOfTextAtSize(word, size) > width) {
        let i = word.length;
        while (i > 1 && font.widthOfTextAtSize(word.slice(0, i), size) > width) i--;
        lines.push(word.slice(0, i));
        word = word.slice(i);
      }
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Strip characters the subset font cannot draw (keeps the PDF from failing on odd input). */
function safe(text: string): string {
  return text.normalize("NFKD").replace(/[^\x20-\x7E₹©–—‘’“”•…·× ]/g, "");
}

export async function renderInvoicePdf(data: InvoiceData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const isInvoice = data.kind === "invoice";
  pdf.setTitle(`${isInvoice ? "Invoice" : "Payment receipt"} ${data.number} | ProjectKaro`);
  pdf.setAuthor("ProjectKaro");
  pdf.setCreator("projectkaro.com");
  pdf.setProducer("projectkaro.com");

  const regular = await pdf.embedFont(b64(ARCHIVO_REGULAR), { subset: false });
  const semi = await pdf.embedFont(b64(ARCHIVO_SEMIBOLD), { subset: false });
  const display = await pdf.embedFont(b64(ARCHIVO_DISPLAY), { subset: false });
  const logo = await pdf.embedPng(b64(LOGO_PNG));

  const W = 595.28, H = 841.89, M = 48; // A4, 48pt margins
  const page: PDFPage = pdf.addPage([W, H]);
  const right = W - M;
  const text = (s: string, x: number, y: number, o: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb>; align?: "left" | "right" } = {}) => {
    const font = o.font ?? regular, size = o.size ?? 9.5, str = safe(s);
    const w = font.widthOfTextAtSize(str, size);
    page.drawText(str, { x: o.align === "right" ? x - w : x, y, size, font, color: o.color ?? INK });
    return w;
  };
  const rule = (y: number, x1 = M, x2 = right, thickness = 0.75, color = LINE) =>
    page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness, color });

  // Top band: a thin brand-blue bar, like the edge of a drawing sheet.
  page.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: BLUE });

  // Header: logo left, document title + meta right.
  const logoW = 150, logoH = (logo.height / logo.width) * logoW;
  page.drawImage(logo, { x: M, y: H - 56 - logoH, width: logoW, height: logoH });
  text(isInvoice ? "Invoice" : "Payment receipt", right, H - 78, { font: display, size: isInvoice ? 30 : 24, align: "right" });

  // Status pill
  const status = data.paidTotal >= data.total ? "PAID" : data.paidTotal > 0 ? "PART PAID" : "PAYMENT DUE";
  const due = status === "PAYMENT DUE";
  const pillW = semi.widthOfTextAtSize(status, 8) + 16;
  page.drawRectangle({ x: right - pillW, y: H - 104, width: pillW, height: 16, color: due ? TINT : GREEN_TINT });
  text(status, right - 8, H - 99, { font: semi, size: 8, color: due ? BLUE : GREEN, align: "right" });

  // Meta table under the header
  let y = H - 150;
  rule(y + 14, M, right, 1.5, INK);
  const metaCols: [string, string][] = [
    [isInvoice ? "Invoice number" : "Receipt number", data.number],
    ["Date issued", istDate(data.issuedAt)],
    data.againstInvoice
      ? ["Against invoice", data.againstInvoice]
      : data.dueDate && data.paidTotal < data.total
      ? ["Due date", istDate(data.dueDate)]
      : ["Payment reference", data.reference || (data.manual ? "" : data.linkId)],
  ].filter(([, v]) => v) as [string, string][];
  const colW = (right - M) / 3;
  metaCols.forEach(([k, v], i) => {
    const x = M + i * colW;
    text(k, x, y, { size: 8, color: MUTED });
    text(v, x, y - 14, { font: semi, size: 10.5 });
  });
  y -= 34;
  rule(y);

  // From / Bill to
  y -= 26;
  const half = (right - M) / 2;
  text("From", M, y, { size: 8, color: MUTED });
  text("Bill to", M + half, y, { size: 8, color: MUTED });
  y -= 16;
  text(STUDIO.name, M, y, { font: semi, size: 11 });
  const custLines = wrap(data.customer.name || "Client", semi, 11, half - 10);
  custLines.forEach((l, i) => text(l, M + half, y - i * 14, { font: semi, size: 11 }));
  const fromLines = [...STUDIO.address, STUDIO.email, STUDIO.phone, STUDIO.web];
  const billLines = [data.customer.email, data.customer.phone].filter(Boolean) as string[];
  fromLines.forEach((l, i) => text(l, M, y - 15 - i * 13, { size: 9.5, color: SOFT }));
  billLines.forEach((l, i) => text(l, M + half, y - 15 - (custLines.length - 1) * 14 - i * 13, { size: 9.5, color: SOFT }));
  y -= 15 + Math.max(fromLines.length, billLines.length + custLines.length - 1) * 13 + 18;

  // Line items
  rule(y + 6, M, right, 1.5, INK);
  y -= 8;
  text("Description", M, y, { size: 8, color: MUTED });
  text("Qty", right - 140, y, { size: 8, color: MUTED, align: "right" });
  text("Amount", right, y, { size: 8, color: MUTED, align: "right" });
  y -= 8;
  rule(y);
  y -= 18;
  const items: InvoiceItem[] = data.items?.length ? data.items : [{ description: data.description, qty: 1, rate: data.total }];
  items.slice(0, 12).forEach((it, idx) => {
    if (idx > 0) y -= 18;
    const descLines = wrap(it.description, semi, 10.5, right - M - 190).slice(0, 3);
    descLines.forEach((l, i) => text(l, M, y - i * 14, { font: semi, size: 10.5 }));
    text(String(it.qty), right - 140, y, { size: 10.5, align: "right" });
    text(inr(it.qty * it.rate), right, y, { font: semi, size: 10.5, align: "right" });
    y -= (descLines.length - 1) * 14 + 14;
    text(it.qty !== 1 ? `${inr(it.rate)} each` : "Professional services", M, y, { size: 8.5, color: MUTED });
    y -= 16;
    rule(y);
  });

  // Totals block (right aligned)
  const tx = right - 220;
  const totalRow = (k: string, v: string, o: { bold?: boolean; color?: ReturnType<typeof rgb>; big?: boolean } = {}) => {
    y -= o.big ? 22 : 18;
    text(k, tx, y, { size: o.big ? 10.5 : 9.5, color: o.bold ? INK : SOFT, font: o.bold ? semi : regular });
    text(v, right, y, { size: o.big ? 13 : 10, font: o.bold ? display : regular, color: o.color ?? INK, align: "right" });
  };
  totalRow("Subtotal", inr(data.total));
  totalRow("Total", inr(data.total), { bold: true });
  if (!isInvoice && data.paidNow !== undefined) totalRow("Received in this payment", inr(data.paidNow));
  totalRow("Amount paid", inr(data.paidTotal), { color: GREEN });
  const balance = Math.max(0, Math.round((data.total - data.paidTotal) * 100) / 100);
  y -= 8;
  page.drawRectangle({ x: tx - 10, y: y - 26, width: right - tx + 10, height: 26, color: balance > 0 ? TINT : GREEN_TINT });
  y -= 18;
  text("Balance due", tx, y, { font: semi, size: 10.5 });
  text(inr(balance), right - 8, y, { font: display, size: 12, color: balance > 0 ? BLUE : GREEN, align: "right" });
  y -= 36;

  if (data.notes) {
    text("Notes", M, y, { font: semi, size: 10 });
    y -= 14;
    wrap(data.notes, regular, 9, right - M).slice(0, 4).forEach((l) => {
      text(l, M, y, { size: 9, color: SOFT });
      y -= 12;
    });
    y -= 16;
  }

  // Payments received
  if (data.payments.length) {
  text("Payments received", M, y, { font: semi, size: 11 });
  y -= 10;
  rule(y, M, right, 1.5, INK);
  y -= 14;
  const pcols = [M, M + 120, M + 270, right];
  text("Date", pcols[0], y, { size: 8, color: MUTED });
  text("Method", pcols[1], y, { size: 8, color: MUTED });
  text("Transaction ID", pcols[2], y, { size: 8, color: MUTED });
  text("Amount", pcols[3], y, { size: 8, color: MUTED, align: "right" });
  y -= 8;
  rule(y);
  for (const p of data.payments) {
    y -= 16;
    text(istDate(p.time), pcols[0], y, { size: 9 });
    text(wrap(p.method, regular, 9, 140)[0] ?? "", pcols[1], y, { size: 9 });
    text(p.id, pcols[2], y, { size: 9, color: SOFT });
    text(inr(p.amount), pcols[3], y, { size: 9, font: semi, align: "right" });
    y -= 7;
    rule(y);
    if (y < 170) break; // stays on one page; more than ~20 instalments is not expected
  }
  }

  // Footer
  const fy = 96;
  rule(fy + 34);
  text(isInvoice ? "Thank you for your business." : "Thank you. This receipt confirms the payment above.", M, fy + 14, { font: semi, size: 10.5 });
  const foot = data.manual
    ? "This is a computer-generated document and does not require a signature."
    : "Payments are processed securely by Cashfree Payments. This is a computer-generated document and does not require a signature.";
  wrap(foot, regular, 8.5, right - M).forEach((l, i) => text(l, M, fy - 2 - i * 11, { size: 8.5, color: SOFT }));
  text(`${STUDIO.name} · Udyam ${STUDIO.udyam} · ${STUDIO.email} · ${STUDIO.phone}`, M, 48, { size: 7.5, color: MUTED });
  text(`${data.number}`, right, 48, { size: 7.5, color: MUTED, align: "right" });

  return pdf.save();
}

/** Readable label for a Cashfree payment_method object. */
export function paymentMethodLabel(group?: string, method?: any): string {
  const nb = method?.netbanking?.netbanking_bank_name;
  const card = method?.card;
  const upi = method?.upi;
  if (upi) return "UPI";
  if (card) return `${card.card_network ? String(card.card_network).toUpperCase() + " " : ""}${card.card_type === "debit_card" ? "debit" : "credit"} card${card.card_number ? " " + String(card.card_number).slice(-8) : ""}`.trim();
  if (nb) return `Netbanking (${nb})`;
  const g = String(group || "").replace(/_/g, " ");
  return g ? g.charAt(0).toUpperCase() + g.slice(1) : "Online payment";
}
