// Makes sure the Talent Utsav page and the payment function agree on every price.
//
//   node tools/check-prices.mjs
//
// It reads the fifty tickets out of talent-utsav.html, compares them with the price
// list in functions/api/create-order.js, then prices a few thousand random orders
// both ways. Run it after touching either file.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");
const source = read("functions/api/create-order.js");
const { quote } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

const page = read("talent-utsav.html");
const tickets = [...page.matchAll(/<li class="tk" id="([^"]+)" data-no="(\d+)" data-fee="(\d+)"/g)].map(([, id, no, fee]) => ({ id, no: +no, fee: +fee }));
const problems = [];
if (tickets.length !== 50) problems.push(`the page has ${tickets.length} tickets, not 50`);
for (const t of tickets) {
  const q = quote([{ id: t.id, n: 1 }], "individual", "");
  if (!q) problems.push(`${t.id} isn't in the payment function`);
  else if (q.total !== t.fee || q.codes[0] !== `${t.no}x1`) problems.push(`${t.id}: page says number ${t.no} at ${t.fee}, server says ${q.codes[0]} at ${q.total}`);
}

// The page's own sum, straight out of fair.js, so the two can't drift apart unnoticed.
const js = read("assets/js/fair.js");
const FROM = +/FROM = (\d+)/.exec(js)[1], OFF = +/OFF = (\d+)/.exec(js)[1], CODES = JSON.parse(/CODES = (\{[^}]*\})/.exec(js)[1].replace(/(\w+):/g, '"$1":').replace(/'/g, '"'));
const shown = (cart, mode, code) => {
  const sub = cart.reduce((a, x) => a + x.fee * x.n, 0), heads = cart.reduce((a, x) => a + x.n, 0);
  const after = mode === "school" && heads >= FROM ? sub * (100 - OFF) / 100 : sub;
  return Math.round(code ? after * (100 - CODES[code]) / 100 : after);
};
let tried = 0;
for (let k = 0; k < 20000 && problems.length < 10; k++) {
  const cart = tickets.filter(() => Math.random() < Math.random()).map((t) => ({ ...t, n: 1 + Math.floor(Math.random() ** 3 * 99) }));
  if (!cart.length) continue;
  const mode = Math.random() < 0.5 ? "school" : "individual", code = ["", ...Object.keys(CODES)][Math.floor(Math.random() * (1 + Object.keys(CODES).length))];
  const q = quote(cart.map(({ id, n }) => ({ id, n })), mode, code), want = shown(cart, mode, code);
  tried++;
  if (!q || q.total !== want) problems.push(`${mode} ${code || "no code"}: page ${want}, server ${q && q.total}`);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`${tickets.length} tickets match. ${tried} random orders came to the same total both ways.`);
