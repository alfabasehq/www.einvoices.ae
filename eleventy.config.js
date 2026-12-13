import { HtmlBasePlugin } from "@11ty/eleventy";
import { formatNumber } from "./public/bill.js";

export default function (eleventyConfig) {
  // Rewrites root-relative URLs when the site is built with --pathprefix
  // (needed only while it is served from username.github.io/repository/).
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ public: "/" });

  // 1000 -> "1,000", 1074.5 -> "1,074.50".
  eleventyConfig.addFilter("number", formatNumber);

  return {
    dir: { input: "src", output: "_site" },
  };
}
