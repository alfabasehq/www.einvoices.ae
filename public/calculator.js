// The cost calculator on the pricing page (src/_includes/pricing.njk). The page holds the prices
// and the wording as JSON in #calculator-data; the calculation itself is shared with the build
// (bill.js). The calculator is hidden in the HTML and shown here, so without JavaScript the page
// shows only the worked examples.
import { bill, formatLine, formatNumber } from "./bill.js";

const calculator = document.getElementById("calculator");
const data = JSON.parse(document.getElementById("calculator-data").textContent);
const entities = document.getElementById("calculator-entities");
const documents = document.getElementById("calculator-documents");
const lines = document.getElementById("calculator-lines");
const total = document.getElementById("calculator-total");

// A whole number no lower than the field's minimum; an empty or unreadable field counts as the
// minimum. The field itself is left as typed.
function read(input) {
  const minimum = Number(input.min);
  const value = Math.floor(Number(input.value));
  return Number.isFinite(value) && value > minimum ? value : minimum;
}

function amount(value) {
  return data.labels.amount.replace("{amount}", formatNumber(value));
}

function update() {
  const result = bill(data.prices, read(entities), read(documents));

  lines.replaceChildren(
    ...result.lines.map((line) => {
      const row = document.createElement("div");
      const label = document.createElement("dt");
      const value = document.createElement("dd");

      label.textContent = data.labels[line.kind];
      if (line.kind !== "plan") {
        const sum = document.createElement("span");
        sum.className = "price-sum";
        sum.dir = "ltr";
        sum.textContent = formatLine(line);
        label.append(sum);
      }
      value.textContent = amount(line.amount);

      row.append(label, value);
      return row;
    }),
  );
  total.textContent = amount(result.total);
}

entities.addEventListener("input", update);
documents.addEventListener("input", update);
update();
calculator.hidden = false;
