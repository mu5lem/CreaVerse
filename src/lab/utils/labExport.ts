import { LabTrialRow, MetricSnapshot, ScienceTopicMeta } from "../types/science";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function triggerDownload(url: string, filename: string): void {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Normalizes both hardware-accelerated <canvas> stages and interactive <svg>
 * stages into a crisp PNG data URL.
 */
export async function captureStageDataUrl(
  stageContainer: HTMLElement | null,
): Promise<string | null> {
  if (!stageContainer) return null;

  const canvasEl = stageContainer.querySelector("canvas");
  if (canvasEl && canvasEl.width > 0 && canvasEl.height > 0) {
    try {
      return canvasEl.toDataURL("image/png");
    } catch {
      // fall through to SVG check
    }
  }

  const svgEl = stageContainer.querySelector("svg");
  if (!svgEl) return null;

  try {
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    const vb = svgEl.viewBox.baseVal;
    const width = vb && vb.width ? vb.width : Math.max(600, svgEl.clientWidth || 600);
    const height = vb && vb.height ? vb.height : Math.max(310, svgEl.clientHeight || 310);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(width));
    clone.setAttribute("height", String(height));

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clone);
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = svgUrl;
    });

    const out = document.createElement("canvas");
    out.width = width * 2;
    out.height = height * 2;
    const ctx = out.getContext("2d");
    if (!ctx) {
      URL.revokeObjectURL(svgUrl);
      return null;
    }
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(img, 0, 0, out.width, out.height);
    URL.revokeObjectURL(svgUrl);
    return out.toDataURL("image/png");
  } catch {
    return null;
  }
}

export async function exportSimulationPng(
  stageContainer: HTMLElement | null,
  topic: ScienceTopicMeta,
  metrics: MetricSnapshot[],
  summary: string,
): Promise<boolean> {
  const stageDataUrl = await captureStageDataUrl(stageContainer);
  if (!stageDataUrl) return false;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = stageDataUrl;
  });

  const width = 1200;
  const stageH = 610;
  const footerH = 180;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = stageH + footerH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  // Slate stage backdrop
  ctx.fillStyle = "#090d16";
  ctx.fillRect(0, 0, width, stageH);

  // Fit stage image cleanly preserving aspect ratio
  const scale = Math.min((width - 48) / img.width, (stageH - 36) / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  ctx.drawImage(img, (width - drawW) / 2, (stageH - drawH) / 2, drawW, drawH);

  // Archival bottom report bar
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, stageH, width, footerH);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, stageH);
  ctx.lineTo(width, stageH);
  ctx.stroke();

  ctx.fillStyle = "#f59e0b";
  ctx.font = "600 14px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `CREALAB · ${topic.discipline.toUpperCase()} · ${topic.subfield.toUpperCase()}`,
    36,
    stageH + 34,
  );

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 24px Georgia, serif";
  ctx.fillText(topic.title.slice(0, 62), 36, stageH + 68);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "15px ui-monospace, monospace";
  ctx.fillText(`${topic.equation}   |   ${summary}`.slice(0, 105), 36, stageH + 98);

  // Top 4 live readouts
  const cols = metrics.slice(0, 4);
  const colW = (width - 72) / Math.max(1, cols.length);
  cols.forEach((m, idx) => {
    const x = 36 + idx * colW;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(m.label.slice(0, 26), x, stageH + 134);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "700 18px ui-monospace, monospace";
    ctx.fillText(`${m.value}${m.unit ? ` ${m.unit}` : ""}`.slice(0, 22), x, stageH + 158);
  });

  const pngUrl = canvas.toDataURL("image/png");
  triggerDownload(pngUrl, `${topic.id}-simulation.png`);
  return true;
}

export async function exportSimulationPdfReport(
  stageContainer: HTMLElement | null,
  topic: ScienceTopicMeta,
  metrics: MetricSnapshot[],
  summary: string,
  trials: LabTrialRow[],
): Promise<boolean> {
  const stageDataUrl = await captureStageDataUrl(stageContainer);
  const timestamp = new Date().toLocaleString();

  const metricsHtml = metrics
    .map(
      (m) => `
      <div class="metric-box">
        <div class="metric-label">${escapeHtml(m.label)}</div>
        <div class="metric-value">${escapeHtml(m.value)} <span class="metric-unit">${escapeHtml(m.unit ?? "")}</span></div>
      </div>`,
    )
    .join("");

  const trialsHtml =
    trials.length > 0
      ? `
      <section>
        <h2>Recorded Experimental Trials (${trials.length})</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              ${metrics.map((m) => `<th>${escapeHtml(m.label)}${m.unit ? ` (${escapeHtml(m.unit)})` : ""}</th>`).join("")}
              <th>Logged</th>
            </tr>
          </thead>
          <tbody>
            ${trials
              .map(
                (t) => `
              <tr>
                <td>#${t.trialNumber}</td>
                ${metrics.map((_, i) => `<td>${escapeHtml(t.metrics[i]?.value ?? "—")}</td>`).join("")}
                <td>${escapeHtml(t.recordedAt)}</td>
              </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </section>`
      : "";

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(topic.title)} — CreaLab Simulation Report</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      line-height: 1.45;
      font-size: 12px;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 10px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
    }
    .eyebrow {
      font-size: 10px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #b45309;
      font-weight: 700;
    }
    h1 {
      font-family: Georgia, serif;
      font-size: 20px;
      margin: 4px 0 2px;
    }
    .eq {
      font-family: ui-monospace, monospace;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 12px;
      margin-top: 6px;
      display: inline-block;
    }
    .stage-wrap {
      background: #090d16;
      border-radius: 10px;
      overflow: hidden;
      margin: 12px 0;
      border: 1px solid #1e293b;
      text-align: center;
    }
    .stage-wrap img {
      max-width: 100%;
      max-height: 290px;
      display: block;
      margin: 0 auto;
    }
    h2 {
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #334155;
      margin: 14px 0 6px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
    }
    .metric-box {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 8px 10px;
      background: #f8fafc;
    }
    .metric-label { font-size: 10px; color: #475569; }
    .metric-value { font-family: ui-monospace, monospace; font-size: 14px; font-weight: 700; margin-top: 2px; }
    .metric-unit { font-size: 10px; font-weight: 400; color: #64748b; }
    .summary-box {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 8px;
      padding: 8px 10px;
      font-family: ui-monospace, monospace;
      font-size: 11px;
      margin-top: 6px;
    }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 11px; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 8px; text-align: left; }
    th { background: #f1f5f9; font-weight: 600; }
    .footer {
      margin-top: 18px;
      padding-top: 8px;
      border-top: 1px solid #cbd5e1;
      font-size: 10px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="eyebrow">CreaLab Simulation Report · ${escapeHtml(topic.discipline)} · ${escapeHtml(topic.subfield)}</div>
      <h1>${escapeHtml(topic.title)}</h1>
      <div class="eq">${escapeHtml(topic.equation)}</div>
    </div>
    <div style="text-align:right;font-size:10px;color:#475569;">
      <div>Generated: ${escapeHtml(timestamp)}</div>
      <div>Reference Scope: ${escapeHtml(topic.level)}</div>
    </div>
  </div>

  <p>${escapeHtml(topic.summary)}</p>

  ${stageDataUrl ? `<div class="stage-wrap"><img src="${stageDataUrl}" alt="${escapeHtml(topic.title)}" /></div>` : ""}

  <section>
    <h2>Digital Instrument Readouts</h2>
    <div class="metrics-grid">${metricsHtml}</div>
    <div class="summary-box">Active Snapshot: ${escapeHtml(summary)}</div>
  </section>

  ${trialsHtml}

  <section>
    <h2>Core Scientific Takeaway</h2>
    <p>${escapeHtml(topic.keyTakeaway)}</p>
  </section>

  <div class="footer">
    <span>CreaLab · CreaVerse Virtual Laboratory</span>
    <span>1,000 Open-Access Simulations</span>
  </div>
</body>
</html>`;

  // Use an in-DOM hidden print iframe so sandboxed iframes never invoke window.open
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  return new Promise<boolean>((resolve) => {
    const cleanup = () => {
      window.setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    };

    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        cleanup();
        resolve(true);
      } catch {
        cleanup();
        resolve(false);
      }
    };
    iframe.srcdoc = html;
  });
}

export function exportTrialsCsv(
  topic: ScienceTopicMeta,
  metrics: MetricSnapshot[],
  trials: LabTrialRow[],
): boolean {
  if (trials.length === 0) return false;
  const csvEscape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const headers = [
    "Trial",
    "Time",
    ...metrics.map((m) => `${m.label}${m.unit ? ` (${m.unit})` : ""}`),
    "Notes",
  ].map(csvEscape);

  const rows = trials.map((row) =>
    [
      String(row.trialNumber),
      row.recordedAt,
      ...metrics.map((_, idx) => String(row.metrics[idx]?.value ?? "")),
      row.summary,
    ].map(csvEscape),
  );

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${topic.id}-lab-data.csv`);
  URL.revokeObjectURL(url);
  return true;
}
