// Usage: node tools/seo-parity.mjs snapshot <baseUrl> <out.json>
//        node tools/seo-parity.mjs diff <baseline.json> <candidate.json>
import fs from "node:fs";
import crypto from "node:crypto";
const [mode, a, b] = process.argv.slice(2);
const pick = (re, s) => (s.match(re) || [])[1]?.trim() || "";
const all = (re, s) => [...s.matchAll(re)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());
async function snap(base, out) {
  const sm = await (await fetch(base + "/sitemap.xml")).text();
  const paths = new Set(["/", ...[...sm.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname)]);
  const res = {};
  for (const p of paths) {
    const r = await fetch(base + p, { redirect: "manual" });
    const h = await r.text();
    const body = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    res[p] = {
      status: r.status,
      title: pick(/<title[^>]*>([^<]*)/, h),
      desc: pick(/<meta name="description" content="([^"]*)"/, h),
      canonical: pick(/<link rel="canonical" href="([^"]*)"/, h).replace(/^https?:\/\/[^/]+/, ""),
      robots: pick(/<meta name="robots" content="([^"]*)"/, h),
      h1: all(/<h1[^>]*>([\s\S]*?)<\/h1>/g, h),
      h2: all(/<h2[^>]*>([\s\S]*?)<\/h2>/g, h),
      jsonld: [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => crypto.createHash("md5").update(m[1]).digest("hex").slice(0, 8)),
      links: [...new Set([...h.matchAll(/href="(\/(?!_next)[^"#?]*)"/g)].map((m) => m[1]))].sort(),
      words: body.split(" ").length,
    };
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(`saved ${Object.keys(res).length} pages -> ${out}`);
}
function diff(f1, f2) {
  const A = JSON.parse(fs.readFileSync(f1)), B = JSON.parse(fs.readFileSync(f2));
  let bad = 0;
  for (const p of Object.keys(A)) {
    if (!B[p]) { console.log("MISSING", p); bad++; continue; }
    for (const k of ["status", "title", "desc", "canonical", "robots"]) if (A[p][k] !== B[p][k]) { console.log(`CHANGED ${p} ${k}:\n  live: ${A[p][k]}\n  new:  ${B[p][k]}`); bad++; }
    for (const k of ["h1", "h2", "jsonld"]) if (JSON.stringify(A[p][k]) !== JSON.stringify(B[p][k])) { console.log(`CHANGED ${p} ${k}`); bad++; }
    const lost = A[p].links.filter((l) => !B[p].links.includes(l));
    if (lost.length) { console.log(`LOST LINKS ${p}: ${lost.join(", ")}`); bad++; }
    if (B[p].words < A[p].words * 0.85) { console.log(`LESS TEXT ${p}: ${A[p].words} -> ${B[p].words}`); bad++; }
  }
  for (const p of Object.keys(B)) if (!A[p]) console.log("NEW PAGE (check sitemap/noindex)", p);
  console.log(bad ? `${bad} difference(s)` : "PARITY OK");
}
mode === "snapshot" ? await snap(a, b) : diff(a, b);
