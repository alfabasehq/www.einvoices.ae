import { HtmlBasePlugin } from "@11ty/eleventy";
import { bill, formatLine, formatNumber } from "./public/bill.js";

export default function (eleventyConfig) {
  // Rewrites root-relative URLs when the site is built with --pathprefix
  // (needed only while it is served from username.github.io/repository/).
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ public: "/" });

  // 1000 -> "1,000", 1074.5 -> "1,074.50".
  eleventyConfig.addFilter("number", formatNumber);

  // What a customer with this many legal entities and documents pays in a month, from the prices
  // in src/_data/site.json: the total and the sum behind it ("99 + 2 × 49 + 150 × 0.50"; empty
  // when the total is the plan's price alone). The calculation is public/bill.js, which the
  // calculator on the pricing page uses too.
  eleventyConfig.addFilter("bill", (example, site) => {
    const { total, lines } = bill(site, example.entities, example.documents);
    const parts = lines.map((line) => (line.kind === "plan" ? line.price : formatLine(line)));
    return { total: formatNumber(total), sum: parts.length > 1 ? parts.join(" + ") : "" };
  });

  return {
    dir: { input: "src", output: "_site" },
  };
}
