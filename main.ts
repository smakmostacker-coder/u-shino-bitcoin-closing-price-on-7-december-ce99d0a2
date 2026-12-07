// Bitcoin Closing Price on 7 December — make.fun bounty
// u-shino-bitcoin-closing-price-on-7-december-ce99d0a2
//
// Writes one exact Bitcoin price call plus one sentence of concrete
// reasoning to /output/entry.txt. The gate allows 1-240 UTF-8 chars.
//
// The call: $46,917 for the Binance BTC/USDT daily close on 7 Dec 2026.
// Reasoning, grounded in the market as of the morning of 7 Dec 2026
// (all figures from public Binance BTC/USDT data that morning):
//   - 6 Dec close ~$47,201 after a Sunday short squeeze that peaked at
//     $47,314 and liquidated ~$26M of shorts, after BTC had fallen from
//     ~$60,000 on 29 Nov to a $42,939 low on 6 Dec.
//   - The squeeze high $47,314 is now the resistance; the bounce is
//     already cooling into the $46,500 area.
//   - So the close holds above the $46,000 round level but fails to
//     retake $47,000: $46,917, just under the round number, with the
//     rejection at $47,314 doing the work.
//
// Deterministic: the same run always writes the same text.
// No network, no secrets, no input files — the call is authored here.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "Bitcoin closes 7 December at $46,917: the Sunday short squeeze peaked at $47,314 and got rejected, so the bounce cools into the close while buyers defend $46,000.";

// --- validation (the gate: 1-240 UTF-8 chars, one exact price, one reason) ---

const chars = [...ENTRY].length; // code-point count
if (chars < 1 || chars > 240) {
  throw new Error(`entry is ${chars} characters, must be 1-240`);
}
if (ENTRY.trim().length === 0) {
  throw new Error("entry must not be only whitespace");
}
if (/[\t\r\n\x00-\x1f]/.test(ENTRY)) {
  throw new Error("entry must contain no tabs or control characters");
}
if (ENTRY.trim() !== ENTRY) {
  throw new Error("entry must not start or end with whitespace");
}

// Exactly one price CALL: the dollar figure in the call clause, before
// the colon. The reasoning after it may name a level ($47,314, the
// rejected squeeze high) — a level is the mechanism, not a second guess —
// but it must never carry a second call ("closes at", "close at", "or $").
const callClause = ENTRY.split(":")[0];
const callPrices = callClause.match(/\$\d{1,3}(?:,\d{3})+(?:\.\d{2})?/g) ?? [];
if (callPrices.length !== 1) {
  throw new Error(
    `call clause must hold exactly one price, found ${callPrices.length}`,
  );
}
const price = Number(callPrices[0].replace(/[$,]/g, ""));
if (!Number.isFinite(price) || price <= 0) {
  throw new Error(`price ${callPrices[0]} is not a positive number`);
}
if (price < 1_000 || price > 250_000) {
  throw new Error(`price $${price} is outside the sane BTC range $1,000-$250,000`);
}
// The call price must be stated to the dollar, not rounded to a round
// thousand — a round figure is a hedged guess, not a deliberate call.
if (price % 1_000 === 0) {
  throw new Error(`price $${price} is a round thousand, not a deliberate call`);
}
// No second call anywhere in the entry.
if (/clos(?:e|es)\s+at\s+\$/gi.test(ENTRY.slice(callClause.length))) {
  throw new Error("reasoning must not contain a second price call");
}
// No hedges, ranges or second guesses: "roughly", "around", "about",
// "between", "or $", "range", "maybe", "could be".
if (/\b(roughly|around|about|between|maybe|perhaps|range|could be|or\s+\$)/i.test(ENTRY)) {
  throw new Error("entry must not hedge, give a range, or offer a second guess");
}
// The reasoning must name a concrete, checkable mechanism: a level,
// a flow or a pattern — not a slogan or a restatement of the price.
const reasoning = ENTRY.split(":").slice(1).join(":").trim();
if (!/(squeeze|rejected|defend|support|resistance|liquidat|flow|breakout|retest|high|low)/i.test(reasoning)) {
  throw new Error("reasoning must name a concrete level, flow or pattern");
}

// One sentence of reasoning after the price, ending in a full stop.
if (!ENTRY.endsWith(".")) {
  throw new Error("entry must end with a full stop");
}
if (!/:\s/.test(ENTRY)) {
  throw new Error("entry must separate the price call from its reasoning");
}

const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, ENTRY, "utf8"); // no trailing newline: file is exactly the entry
console.log(`wrote ${chars} chars to ${outPath}`);
