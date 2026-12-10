const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const LETTERS = /\p{L}/gu;

/** True when the text contains Urdu / Arabic-script letters. */
export function hasUrdu(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
}

/** True when at least a third of the letters are Urdu (so mixed English technical terms stay Urdu). */
export function isMostlyUrdu(text: string): boolean {
  const letters = text.match(LETTERS)?.length ?? 0;
  if (letters === 0) return false;
  return (text.match(ARABIC_SCRIPT)?.length ?? 0) / letters >= 0.33;
}

/** Props that render a piece of text in readable Nastaliq, right-to-left, when it is Urdu. */
export function urduProps(urdu: boolean) {
  return urdu ? ({ dir: "rtl", lang: "ur", className: "urdu-text" } as const) : ({} as const);
}
