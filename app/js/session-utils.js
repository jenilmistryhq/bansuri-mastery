import { update } from "./state.js";
import { parseNotation } from "./core/notation.js";

export function recordEar(res) {
  if (!res || !res.level) return;
  update(s => { const e = s.ear[res.level] || { right: 0, total: 0 }; e.total++; if (res.correct) e.right++; s.ear[res.level] = e; });
}

export function holdSpec(b) {
  const text = b.text || "";
  if (b.id === "READ" || b.id === "R" || !/long tones?|first sound|\bhold (each|the|a|it)\b/i.test(text)) return null;
  const notes = [];
  for (const m of text.matchAll(/`([^`]+)`/g)) {
    const p = parseNotation(m[1]);
    if (p.skipped.length) continue;
    for (const tk of p.tokens) if (tk.type === "beat") for (const it of tk.items) if (it.semi !== undefined && !notes.includes(it.semi)) notes.push(it.semi);
  }
  if (!notes.length) {
    const run = text.match(/(?:^|\s)((?:\.?[SrRgGmMPdDnN]'?\s+)+\.?[SrRgGmMPdDnN]'?)(?=[\s,.;]|$)/);
    if (run) for (const tk of parseNotation(run[1]).tokens) if (tk.type === "beat") for (const it of tk.items) if (it.semi !== undefined && !notes.includes(it.semi)) notes.push(it.semi);
  }
  if (!notes.length && /\bSa\b/.test(text)) notes.push(0);
  const sec = text.match(/(\d+)(?:\s*-\s*\d+)?\s*s\b/);
  const seconds = sec ? Math.min(30, Math.max(3, Number(sec[1]))) : (/first sound/i.test(text) ? 3 : 8);
  return { targets: notes.length ? notes : null, seconds, cents: 30 };
}
