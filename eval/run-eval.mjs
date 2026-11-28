import fs from "node:fs/promises";
import path from "node:path";

const IMAGES_DIR = path.resolve(process.cwd(), "eval", "images");
const RESULTS_CSV = path.resolve(process.cwd(), "eval", "results.csv");
const API_URL = process.env.EVAL_API_URL ?? "http://localhost:3000/api/analyze";
const DELAY_MS = Number(process.env.EVAL_DELAY_MS ?? 4500);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

function csvEscape(value) {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

async function main() {
  const entries = await fs.readdir(IMAGES_DIR);
  const imageFiles = entries
    .filter((name) => {
      const ext = path.extname(name).toLowerCase();
      return ext in MIME_BY_EXT;
    })
    .sort();

  if (imageFiles.length === 0) {
    console.error(
      `No images found in ${IMAGES_DIR}. Add .jpg, .png, or .webp files and re-run.`
    );
    process.exit(1);
  }

  const rows = [
    [
      "filename",
      "status",
      "duration_ms",
      "item",
      "condition",
      "recommendation",
      "fallback",
      "confidence",
      "reason",
      "error_code",
    ].join(","),
  ];

  for (const filename of imageFiles) {
    const filePath = path.join(IMAGES_DIR, filename);
    const ext = path.extname(filename).toLowerCase();
    const mimeType = MIME_BY_EXT[ext];
    const buffer = await fs.readFile(filePath);

    const formData = new FormData();
    formData.append("image", new Blob([buffer], { type: mimeType }), filename);

    const startedAt = Date.now();
    let status = 0;
    let payload = {};

    try {
      const res = await fetch(API_URL, { method: "POST", body: formData });
      status = res.status;
      payload = await res.json();
    } catch (err) {
      console.error(
        `Failed to reach ${API_URL}. Start the dev server first with: npm run dev`
      );
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    }

    const durationMs = Date.now() - startedAt;
    const isOk = status === 200;

    rows.push(
      [
        csvEscape(filename),
        csvEscape(status),
        csvEscape(durationMs),
        csvEscape(isOk ? payload.item : ""),
        csvEscape(isOk ? payload.condition : ""),
        csvEscape(isOk ? payload.recommendation : ""),
        csvEscape(isOk ? payload.fallback : ""),
        csvEscape(isOk ? payload.confidence : ""),
        csvEscape(isOk ? payload.reason : payload?.error?.message ?? ""),
        csvEscape(isOk ? "" : payload?.error?.code ?? "UNKNOWN"),
      ].join(",")
    );

    console.log(
      `${filename}: HTTP ${status} (${durationMs} ms) -> ${
        isOk ? `${payload.recommendation} (${payload.item})` : payload?.error?.code
      }`
    );

    if (filename !== imageFiles[imageFiles.length - 1] && DELAY_MS > 0) {
      await sleep(DELAY_MS);
    }
  }

  await fs.writeFile(RESULTS_CSV, `${rows.join("\n")}\n`, "utf8");
  console.log(`\nWrote ${imageFiles.length} rows to ${RESULTS_CSV}`);

  // Compute Phase 10 summary metrics
  const parsedRows = rows.slice(1).map((line) => {
    const cols = line.split('","').map((c) => c.replace(/^"|"$/g, ""));
    return {
      status: Number(cols[1]),
      durationMs: Number(cols[2]),
      recommendation: cols[5],
    };
  });

  const validRuns = parsedRows.filter((r) => r.status === 200 || r.status === 422);
  const okRuns = parsedRows.filter((r) => r.status === 200);
  const keptRuns = okRuns.filter((r) => r.recommendation !== "trash");
  const sortedDurations = parsedRows.map((r) => r.durationMs).sort((a, b) => a - b);
  const mid = Math.floor(sortedDurations.length / 2);
  const medianMs =
    sortedDurations.length % 2 === 0
      ? Math.round((sortedDurations[mid - 1] + sortedDurations[mid]) / 2)
      : sortedDurations[mid];

  const reliabilityPct = Math.round((validRuns.length / parsedRows.length) * 100);
  const steerAwayPct =
    okRuns.length > 0 ? Math.round((keptRuns.length / okRuns.length) * 100) : 0;

  console.log("--- Summary Metrics ---");
  console.log(`Total images:   ${parsedRows.length}`);
  console.log(`Reliability:    ${validRuns.length}/${parsedRows.length} (${reliabilityPct}%)`);
  console.log(`Steer-away:     ${keptRuns.length}/${okRuns.length} (${steerAwayPct}%)`);
  console.log(`Median latency: ${medianMs} ms`);
}

main();
