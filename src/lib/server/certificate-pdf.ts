/**
 * Certificate PDF (A4 landscape), drawn with pdf-lib so it runs on Cloudflare Workers.
 * Mirrors src/components/Certificate/CertificateView + certificate.module.css: all layout numbers below are the
 * same CSS pixel values (1123 × 794 sheet), converted to points when drawing.
 */
import { PDFDocument, degrees, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import {
  CORMORANT_400_ITALIC,
  CORMORANT_500,
  CORMORANT_500_ITALIC,
  INTER_400,
  INTER_600,
  SIGNATURE_D,
} from "./certificate-assets";
import { LOGO_PNG } from "./invoice-assets";
import { bodyParts, longDate, sealYear, termLabel, type CertificateData } from "@/components/Certificate/certificate-data";

const W = 1123;
const H = 794;
const PW = 841.89;
const K = PW / W;
const PH = H * K;

const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};
const X = (x: number) => x * K;
const Y = (y: number) => PH - y * K;

type F = { embedded: PDFFont; layout: any; upm: number; asc: number; desc: number; has: (cp: number) => boolean };

/** Positions every character of a run with the font's own advances and kerning, plus optional letter-spacing (px). */
function run(f: F, text: string, size: number, spacing = 0) {
  const clean = Array.from(text).map((c) => (f.has(c.codePointAt(0)!) ? c : "?")).join("");
  const r = f.layout.layout(clean, { liga: false, clig: false, dlig: false, hlig: false });
  const out: { ch: string; x: number; w: number }[] = [];
  let x = 0;
  r.glyphs.forEach((g: any, i: number) => {
    const w = (r.positions[i].xAdvance / f.upm) * size;
    const cp = g.codePoints?.[0];
    out.push({ ch: cp ? String.fromCodePoint(cp) : "", x: x + (r.positions[i].xOffset / f.upm) * size, w });
    x += w + spacing;
  });
  return { chars: out, width: x };
}

function baseline(f: F, top: number, lineHeight: number, size: number) {
  const A = (f.asc / f.upm) * size;
  const D = (-f.desc / f.upm) * size;
  return top + (lineHeight - (A + D)) / 2 + A;
}

export async function renderCertificatePdf(d: CertificateData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`ProjectKaro certificate ${d.certNo}`);
  pdf.setAuthor("ProjectKaro");
  const page = pdf.addPage([PW, PH]);

  const load = async (b: string): Promise<F> => {
    const bytes = b64(b);
    const embedded = await pdf.embedFont(bytes, { subset: true });
    const layout: any = (fontkit as any).create(bytes);
    const cmap = layout.characterSet as number[];
    const set = new Set<number>(cmap);
    return { embedded, layout, upm: layout.unitsPerEm, asc: layout.ascent, desc: layout.descent, has: (cp) => set.has(cp) };
  };
  const inter = await load(INTER_400);
  const interB = await load(INTER_600);
  const serif = await load(CORMORANT_500);
  const serifI = await load(CORMORANT_400_ITALIC);
  const serifI5 = await load(CORMORANT_500_ITALIC);

  const rect = (x: number, y: number, w: number, h: number, color: string, opacity = 1) =>
    page.drawRectangle({ x: X(x), y: Y(y + h), width: w * K, height: h * K, color: hex(color), opacity });
  const frame = (x: number, y: number, w: number, h: number, color: string) =>
    page.drawRectangle({ x: X(x), y: Y(y + h), width: w * K, height: h * K, borderColor: hex(color), borderWidth: 1 * K });

  /** Draws text with its CSS box top and line-height; align "right" treats x as the right edge. */
  const text = (s: string, x: number, top: number, lh: number, f: F, size: number, color: string, opts: { spacing?: number; align?: "left" | "right"; upper?: boolean } = {}) => {
    const t = opts.upper ? s.toUpperCase() : s;
    const r = run(f, t, size, opts.spacing ?? 0);
    const x0 = opts.align === "right" ? x - r.width : x;
    const by = baseline(f, top, lh, size);
    for (const c of r.chars) {
      if (!c.ch.trim()) continue;
      page.drawText(c.ch, { x: X(x0 + c.x), y: Y(by), size: size * K, font: f.embedded, color: hex(color) });
    }
    return r.width;
  };

  // Background: cream base with the soft blue-grey corner (CSS 200deg gradient, #f0f2f7 → #fcfbf8 at 38%).
  rect(0, 0, W, H, "#fcfbf8");
  {
    const ang = (200 * Math.PI) / 180;
    const dir = { x: Math.sin(ang), y: -Math.cos(ang) };
    const len = Math.abs(W * Math.sin(ang)) + Math.abs(H * Math.cos(ang));
    const cx = W / 2, cy = H / 2;
    const N = 48;
    const c0 = [0xf0, 0xf2, 0xf7], c1 = [0xfc, 0xfb, 0xf8];
    for (let i = 0; i < N; i++) {
      const t0 = (i / N) * 0.38, t1 = ((i + 1) / N) * 0.38 + 0.002;
      const tm = (t0 + t1) / 2 / 0.38;
      const col = c0.map((v, k) => Math.round(v + (c1[k] - v) * tm));
      const s0 = (t0 - 0.5) * len, s1 = (t1 - 0.5) * len;
      const px = -dir.y, py = dir.x; // perpendicular
      const L = 2400;
      const pt = (s: number, p: number) => ({ x: cx + dir.x * s + px * p, y: cy + dir.y * s + py * p });
      const q = [pt(s0, -L), pt(s0, L), pt(s1, L), pt(s1, -L)];
      const dpath = `M ${q.map((p) => `${(p.x * K).toFixed(2)} ${(p.y * K).toFixed(2)}`).join(" L ")} Z`;
      page.drawSvgPath(dpath, { x: 0, y: PH, color: rgb(col[0] / 255, col[1] / 255, col[2] / 255), borderWidth: 0 });
    }
  }

  frame(34.5, 34.5, W - 69, H - 69, "#d6d7da");
  frame(40.5, 40.5, W - 81, H - 81, "#e3e3e3");
  rect(34, 34, 12, 725, "#2563eb");

  const logo = await pdf.embedPng(b64(LOGO_PNG));
  page.drawImage(logo, { x: X(109), y: Y(76 + 41.4), width: 138 * K, height: 41.4 * K });

  // Certificate number / intern ID
  const idLine = (label: string, value: string, top: number) => {
    const rv = run(interB, value, 9.8, 9.8 * 0.14);
    const rl = run(inter, label.toUpperCase(), 9.8, 9.8 * 0.235);
    const right = W - 91;
    const total = rl.width + 6 + rv.width;
    text(label, right - total, top, 17, inter, 9.8, "#8a8d98", { spacing: 9.8 * 0.235, upper: true });
    text(value, right - rv.width, top, 17, interB, 9.8, "#0f1a3a", { spacing: 9.8 * 0.14 });
  };
  idLine("Certificate No.", d.certNo, 75);
  if (d.internId) idLine("Intern ID", d.internId, 92);

  // Eyebrow, "This is to certify that", name
  rect(113, 157 + 8, 32, 1, "#2563eb");
  text("Certificate of completion", 157, 157, 17, interB, 11.5, "#2563eb", { spacing: 11.5 * 0.365, upper: true });
  text("This is to certify that", 113, 189, 32, serifI, 22.6, "#8a8d9b");
  const nameSize = d.name.length > 24 ? Math.max(44, Math.floor((84 * 24) / d.name.length)) : 84;
  text(d.name || "Full name", 111, 212, 108, serif, nameSize, "#0b1530", { spacing: -0.015 * nameSize });
  rect(113, 326, 567, 2, "#dcdde0");
  rect(113, 326, 103, 2, "#0f1a3a");

  // Sentence, wrapped to 600px
  type Word = { s: string; bold: boolean };
  const words: Word[] = [];
  const push = (str: string, bold: boolean) => str.split(/\s+/).filter(Boolean).forEach((w) => words.push({ s: w, bold }));
  if (d.bodyOverride.trim()) push(d.bodyOverride, false);
  else {
    const b = bodyParts(d);
    // keep the bold programme glued to the words around it (no spaces inside the template pieces)
    const lead = b.lead.trimEnd().split(/\s+/).filter(Boolean);
    lead.forEach((w) => words.push({ s: w, bold: false }));
    b.programme.split(/\s+/).filter(Boolean).forEach((w) => words.push({ s: w, bold: true }));
    push(b.tail, false);
  }
  const BS = 13.6, LH = 22.5, BW = 600;
  const spaceW = run(inter, " ", BS).width;
  const lines: Word[][] = [[]];
  let lw = 0;
  for (const w of words) {
    const ww = run(w.bold ? interB : inter, w.s, BS).width;
    if (lines[lines.length - 1].length && lw + spaceW + ww > BW) {
      lines.push([]);
      lw = 0;
    }
    lw += (lines[lines.length - 1].length ? spaceW : 0) + ww;
    lines[lines.length - 1].push(w);
  }
  lines.forEach((ln, i) => {
    let x = 113;
    ln.forEach((w, j) => {
      if (j) x += spaceW;
      x += text(w.s, x, 344 + i * LH, LH, w.bold ? interB : inter, BS, w.bold ? "#0f1a3a" : "#3b4254");
    });
  });

  // Role / term / mode
  const metaTop = 344 + Math.max(67.5, lines.length * LH) + 19.5;
  const cols: [string, string, number][] = [["Role", d.role, 113], ["Term", termLabel(d.termStart, d.termEnd), 259], ["Mode", d.mode, 430]];
  for (const [label, value, x] of cols) {
    text(label, x, metaTop, 10, inter, 8.5, "#8a8d98", { spacing: 8.5 * 0.24, upper: true });
    text(value, x, metaTop + 17, 18, inter, 12.5, "#0f1a3a");
  }

  // Signature, signer, date
  page.drawSvgPath(SIGNATURE_D, { x: X(120), y: Y(658), scale: K, color: hex("#142869"), borderWidth: 0 });
  rect(113, 669, 265, 1, "#b4b6bd");
  text("Akshay Kumar Bolusani", 113, 679, 16, interB, 12.5, "#0b1530");
  text("Founder, ProjectKaro", 113, 695, 16, inter, 11.5, "#8a8d98");
  text(longDate(d.issueDate), 438, 655, 30, serif, 22.6, "#0b1530");
  rect(438, 687, 159, 1, "#b4b6bd");
  text("Date of issue", 438, 696.5, 14, inter, 10.8, "#8a8d98");

  drawSeal(page, { f: { inter: interB, serif: serifI5 }, cx: 960.5, cy: 641.5, programme: d.programme, year: sealYear(d), cohort: d.cohort, run, X, Y });

  text(`Verify this certificate: info@projectkaro.com · quote ${d.certNo} · www.projectkaro.com`, 113, 732, 12, inter, 9, "#a0a3ad", { spacing: 9 * 0.05 });

  return pdf.save();
}

function drawSeal(
  page: PDFPage,
  o: { f: { inter: F; serif: F }; cx: number; cy: number; programme: string; year: string; cohort: string; run: typeof run; X: (x: number) => number; Y: (y: number) => number },
) {
  const { cx, cy, X: x, Y: y } = o;
  const blue = hex("#2563eb");
  const circle = (r: number, w: number, opacity = 1) => page.drawCircle({ x: x(cx), y: y(cy), size: r * K, borderColor: blue, borderWidth: w * K, borderOpacity: opacity });
  circle(76.5, 1);
  for (let i = 0; i < 120; i++) {
    const a = (i * 3 * Math.PI) / 180;
    const r1 = 72.6, r2 = (i * 3) % 15 === 0 ? 75.8 : 74.6;
    page.drawLine({ start: { x: x(cx + r1 * Math.sin(a)), y: y(cy - r1 * Math.cos(a)) }, end: { x: x(cx + r2 * Math.sin(a)), y: y(cy - r2 * Math.cos(a)) }, thickness: 0.55 * K, color: blue });
  }
  for (const sx of [-65.3, 65.3]) page.drawCircle({ x: x(cx + sx), y: y(cy), size: 1.3 * K, color: blue });

  const arc = (txt: string, r: number, size: number, top: boolean) => {
    const f = o.f.inter;
    const spacing = size * 0.26;
    const rr = o.run(f, txt, size, spacing);
    const total = rr.width - spacing;
    for (const c of rr.chars) {
      if (!c.ch.trim()) continue;
      const mid = (c.x + c.w / 2 - total / 2) / r; // radians from the centre line
      if (top) {
        const px = cx + r * Math.sin(mid), py = cy - r * Math.cos(mid);
        const ox = px - (c.w / 2) * Math.cos(mid), oy = py - (c.w / 2) * Math.sin(mid);
        page.drawText(c.ch, { x: x(ox), y: y(oy), size: size * K, font: f.embedded, color: blue, rotate: degrees((-mid * 180) / Math.PI) });
      } else {
        const px = cx + r * Math.sin(mid), py = cy + r * Math.cos(mid);
        const ox = px - (c.w / 2) * Math.cos(mid), oy = py + (c.w / 2) * Math.sin(mid);
        page.drawText(c.ch, { x: x(ox), y: y(oy), size: size * K, font: f.embedded, color: blue, rotate: degrees((mid * 180) / Math.PI) });
      }
    }
  };
  arc("PROJECTKARO · VERIFIED", 62, 7.1, true);
  arc((o.programme || "").toUpperCase().slice(0, 34), 65.5, 7.1, false);

  circle(57, 0.6, 0.75);
  circle(54.2, 1.3);
  const petals = (rad: number, rx: number, ry: number, off: number, opacity: number) => {
    for (let i = 0; i < 24; i++) {
      const a = ((i * 15 + off) * Math.PI) / 180;
      page.drawEllipse({
        x: x(cx + rad * Math.cos(a)), y: y(cy + rad * Math.sin(a)),
        xScale: rx * K, yScale: ry * K, rotate: degrees((-(i * 15 + off) * 1)),
        borderColor: blue, borderWidth: 0.7 * K, borderOpacity: opacity,
      });
    }
  };
  petals(35.2, 16.4, 6.6, 7.5, 0.55);
  petals(35.4, 15.6, 5.8, 0, 1);
  page.drawCircle({ x: x(cx), y: y(cy), size: 20.4 * K, color: hex("#fdfcfa"), borderColor: blue, borderWidth: 1.2 * K });

  const c = (t: string, f: F, size: number, baseY: number, spacing: number) => {
    const r = o.run(f, t, size, spacing);
    const w = r.width - spacing;
    for (const ch of r.chars) if (ch.ch.trim()) page.drawText(ch.ch, { x: x(cx - w / 2 + ch.x), y: y(baseY), size: size * K, font: f.embedded, color: hex("#1e56e8") });
  };
  c(o.year, o.f.serif, 14.5, cy - 1.6, 0);
  c((o.cohort || "").toUpperCase(), o.f.inter, 5.1, cy + 9.6, 5.1 * 0.24);
}
