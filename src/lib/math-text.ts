/**
 * Keeps money amounts from being read as maths. The renderer treats "$...$" as a formula, so a
 * reply like "a jacket costs $60 after a 20% discount" would turn into broken italic symbols.
 *  - "\$" (an escaped dollar, which the model often writes for money) becomes a plain "$".
 *  - "$60 after", "$1,000." and "$5" at the end of a sentence are treated as money, not maths.
 * Real formulas such as $2x+3=7$ or $5 + 3 = 8$ are left alone.
 */
const ESCAPED = /\\\$/g;
const MONEY = /\$(?=\d[\d,]*(?:\.\d+)?(?:\s+[A-Za-z]{2,}|[.,;:!?)](?:\s|$)|$))/g;

export function protectCurrency(text: string): string {
  return text.replace(ESCAPED, "&#36;").replace(MONEY, "&#36;");
}
