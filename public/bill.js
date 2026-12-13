// Works out a monthly bill from the prices in src/_data/site.json. Used twice: by the build, for the
// worked examples on the pricing page (eleventy.config.js), and in the browser, for the calculator
// on that page (calculator.js). Keep it free of anything only one of the two has.

// 1000 -> "1,000", 1074.5 -> "1,074.50". Both languages write numbers this way.
export function formatNumber(value) {
  const rounded = Math.round(Number(value) * 100) / 100;
  const digits = Number.isInteger(rounded) ? 0 : 2;
  return rounded.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// What a customer with this many legal entities and documents pays in a month. Each tier's price
// applies only to the documents inside that tier. Returns the total and the lines that add up to
// it: the plan first, then the additional legal entities and each tier of additional documents
// that applies. `price` on a line is the price of one, as written in site.json.
export function bill(prices, entities, documents) {
  const lines = [{ kind: "plan", price: prices.price, amount: Number(prices.price) }];

  const additional = entities - 1;
  if (additional > 0) {
    lines.push({
      kind: "entities",
      count: additional,
      price: prices.additional,
      amount: additional * Number(prices.additional),
    });
  }

  let counted = Number(prices.documents);
  for (const tier of prices.tiers) {
    const upTo = Math.min(documents, tier.upTo ?? Infinity);
    if (upTo <= counted) break;
    lines.push({
      kind: "documents",
      count: upTo - counted,
      price: tier.price,
      amount: (upTo - counted) * Number(tier.price),
    });
    counted = upTo;
  }

  const total = Math.round(lines.reduce((sum, line) => sum + line.amount, 0) * 100) / 100;
  return { total, lines };
}

// "2 × 49": how many and the price of each, for a line other than the plan.
export function formatLine(line) {
  return `${formatNumber(line.count)} × ${line.price}`;
}
