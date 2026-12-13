import React from "react";

interface MathTextProps {
  text: string;
  className?: string;
}

function normalizeSymbols(expr: string): string {
  return expr
    .replace(/\\text\{([^}]*)\}/g, " $1 ")
    .replace(/\\lim/g, "lim")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\gamma/g, "γ")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\mu/g, "μ")
    .replace(/\\lambda/g, "λ")
    .replace(/\\theta/g, "θ")
    .replace(/\\pi/g, "π")
    .replace(/\\sigma/g, "σ")
    .replace(/\\Omega/g, "Ω")
    .replace(/\\circ/g, "°")
    .replace(/\\approx/g, "≈")
    .replace(/\\neq/g, "≠")
    .replace(/\\leq/g, "≤")
    .replace(/\\geq/g, "≥")
    .replace(/\\times/g, "×")
    .replace(/\\pm/g, "±")
    .replace(/\\sqrt/g, "√")
    .replace(/<=>/g, "⇌")
    .replace(/->/g, "→")
    .replace(/\s+/g, " ")
    .trim();
}

function renderFormulaTokens(rawFormula: string, keyPrefix: string): React.ReactNode[] {
  const formula = normalizeSymbols(rawFormula);
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\^\{[^}]+\}|\^(?:\d+|[A-Za-z°+-])|_\{[^}]+\}|_(?:\d+|[A-Za-z°+-]))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(formula);
  let idx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(formula.slice(lastIndex, match.index));
    }
    const token = match[0];
    const isSup = token.startsWith("^");
    const rawContent = token.slice(1);
    const cleanContent =
      rawContent.startsWith("{") && rawContent.endsWith("}") ? rawContent.slice(1, -1) : rawContent;

    if (isSup) {
      nodes.push(
        <sup key={`${keyPrefix}-sup-${idx++}`} className="text-[0.72em] leading-none">
          {cleanContent}
        </sup>,
      );
    } else {
      nodes.push(
        <sub key={`${keyPrefix}-sub-${idx++}`} className="text-[0.72em] leading-none">
          {cleanContent}
        </sub>,
      );
    }

    lastIndex = tokenRegex.lastIndex;
    match = tokenRegex.exec(formula);
  }

  if (lastIndex < formula.length) {
    nodes.push(formula.slice(lastIndex));
  }
  return nodes;
}

/**
 * Pure-React safe scientific formula & prose renderer.
 * Parses inline $...$ blocks for sub/superscripts and scientific symbols without raw HTML injection.
 */
export function MathText({ text, className = "" }: MathTextProps) {
  const paragraphs = text.split(/\n+/);

  return (
    <div className={`space-y-2 ${className}`}>
      {paragraphs.map((para, pIdx) => {
        const parts = para.split(/(\$[^$]+\$)/g);
        return (
          <p key={pIdx} className="leading-relaxed">
            {parts.map((part, i) => {
              if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
                const expr = part.slice(1, -1);
                return (
                  <span
                    key={`${pIdx}-${i}`}
                    className="inline-block font-mono text-[0.92em] px-1.5 py-0.5 mx-0.5 rounded bg-[var(--parchment)] text-[var(--foreground)] border border-[var(--border)]"
                  >
                    {renderFormulaTokens(expr, `${pIdx}-${i}`)}
                  </span>
                );
              }
              return <React.Fragment key={`${pIdx}-${i}`}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}
