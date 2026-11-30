import { parseNotation } from "./core/notation.js";

export function ragaPhrases(md) {
  const name = ((/^# (?:Raga )?(.+)$/m.exec(md) || [])[1] || "").trim();
  const row = label => { const m = new RegExp("^\\|\\s*" + label + "[^|]*\\|\\s*(.+?)\\s*\\|\\s*$", "m").exec(md); return m ? m[1] : ""; };
  const phrases = [];
  const add = text => {
    const notes = [];
    for (const tk of parseNotation(text).tokens) if (tk.type === "beat") for (const it of tk.items) if (it.semi !== undefined) notes.push(it.semi);
    if (notes.length >= 4) phrases.push(notes);
  };
  for (const label of ["Aroh", "Avroh"]) { const c = /`([^`]+)`/.exec(row(label)); if (c) add(c[1]); }
  for (const m of row("Typical movement").matchAll(/`([^`]+)`/g)) add(m[1]);
  const pk = /`([^`]+)`/.exec(row("Pakad"));
  if (pk) { add(pk[1].replace(/,/g, " ")); pk[1].split(",").forEach(add); }
  const notes = row("Notes").split("(")[0].trim();
  return { name, phrases, hint: notes ? "Its notes: " + notes + "." : "" };
}

export function ragaInfo(md) {
  const row = name => { const m = new RegExp("^\\|\\s*" + name + "\\s*\\|\\s*(.+?)\\s*\\|\\s*$", "m").exec(md); return m ? m[1] : ""; };
  const notes = [];
  for (const cell of [row("Aroh"), row("Avroh")]) {
    const code = /`([^`]+)`/.exec(cell);
    if (!code) continue;
    const p = parseNotation(code[1]);
    for (const tk of p.tokens) if (tk.type === "beat") for (const it of tk.items) if (it.semi !== undefined && !notes.includes(it.semi)) notes.push(it.semi);
  }
  notes.sort((a, b) => a - b);
  const letters = (row("Notes").split("(")[0].match(/\b[SrRgGmMPdDnN]\b/g) || []);
  const has = l => letters.includes(l) || notes.some(s => ((s % 12) + 12) % 12 === { P: 7, m: 5, M: 6 }[l]);
  const first = has("P") ? "pa" : (has("m") || has("M")) ? "ma" : "ni";
  return { notes, first };
}
