import { update } from "./state.js";
import { parseNotation } from "./core/notation.js";

export function recordEar(res) {
  if (!res || !res.level) return;
  update(s => { const e = s.ear[res.level] || { right: 0, total: 0 }; e.total++; if (res.correct) e.right++; s.ear[res.level] = e; });
}

const SWARA = { Sa: 0, Re: 2, Ga: 4, Ma: 5, Pa: 7, Dha: 9, Ni: 11 };
function notesOf(text) {
  const p = parseNotation(text);
  if (p.skipped.length) return [];
  const out = [];
  for (const tk of p.tokens) if (tk.type === "beat") for (const it of tk.items) if (it.semi !== undefined) out.push(it.semi);
  return out;
}

export function micSpec(label, criterion) {
  const crit = criterion || "";
  const codes = [...label.matchAll(/`([^`]+)`/g)].map(m => notesOf(m[1])).filter(n => n.length);
  const held = crit.match(/held (\d+) s/i) || label.match(/held (\d+) s/i);
  const centsOf = t => { const m = t.match(/\+\/-(\d+) cents/); return m ? Number(m[1]) : null; };
  const score = crit.match(/(\d+)\s*\/\s*(\d+)/);
  if (/^identify/i.test(label) && codes.length && score) return { kind: "ear", notes: [...new Set(codes.flat())], count: Number(score[2]), pass: Number(score[1]) };
  if (/play back/i.test(label) && score) return { kind: "echo", rounds: Number(score[2]), pass: Number(score[1]), len: 4 };
  if (/komal note/i.test(label) && held) return { kind: "hold", targets: [1, 3, 8, 10], seconds: Number(held[1]), cents: centsOf(crit) || 20 };
  if (/\bhold\b/i.test(label) && codes.length && centsOf(crit) && !held) return { kind: "hold", targets: [...new Set(codes.flat())], seconds: 4, cents: centsOf(crit) };
  if (/up and down/i.test(label) && codes.length && codes[0].length >= 3) return { kind: "phrase", phrase: codes[0].concat(codes[0].slice(0, -1).reverse()), reps: 1 };
  if (/long tone/i.test(label) && held) {
    let targets = codes.length ? [...new Set(codes.flat())] : [];
    if (!targets.length) for (const [w, v] of Object.entries(SWARA)) if (new RegExp("\\b" + w + "\\b").test(label)) targets.push(v);
    const cents = crit.match(/\+\/-(\d+) cents/);
    return { kind: "hold", targets: targets.length ? targets : null, seconds: Number(held[1]), cents: cents ? Number(cents[1]) : 30 };
  }
  if (codes.length && /BPM/i.test(label) && codes[0].length >= 3) {
    const reps = crit.match(/(\d+) clean repetitions?/i) || crit.match(/(\d+) [a-z ]*in a row/i);
    const phrase = /and back/i.test(label) ? codes[0].concat(codes[0].slice(0, -1).reverse()) : codes[0];
    return { kind: "phrase", phrase, reps: reps ? Math.min(5, Number(reps[1])) : 1 };
  }
  return null;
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
