const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const destDir = "D:\\webfarm-technology\\webfarm-standard\\zeko-proposal";
const finalHtml = path.join(destDir, "zeko-proposal-final.html");

let html = fs.readFileSync(finalHtml, "utf8");

// ── 1. REMOVE PRICING SECTION ─────────────────────────────────────────────
// Remove the intro paragraph + pricing-grid block entirely
html = html.replace(
  /\s*<div class="section-body" style="margin-bottom: 4mm;">\s*Every package is designed to deliver measurable ROI.*?<\/div>\s*\n\s*<div class="pricing-grid">[\s\S]*?<\/div>\s*\n\s*<div class="section-eyebrow" style="margin-top: 5mm; margin-bottom: 2mm;">/,
  '\n\n  <div class="section-eyebrow" style="margin-top: 0; margin-bottom: 2mm;">'
);

// ── 2. UPDATE PHONE NUMBER ────────────────────────────────────────────────
html = html.replace(
  /\+91 98765 43210/g,
  "+91 82485 66678"
);

// Write updated file
fs.writeFileSync(finalHtml, html, "utf8");
console.log("✓ Pricing section removed & phone number updated");

// ── 3. RE-EXPORT PDF ─────────────────────────────────────────────────────
const pdfPath = path.join(destDir, "Zeko-Groups-Digital-Proposal-WebFarm.pdf");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const cmd = [
  `"${edgePath}"`,
  "--headless",
  "--disable-gpu",
  "--run-all-compositor-stages-before-draw",
  `--print-to-pdf="${pdfPath}"`,
  `"file:///${finalHtml.replace(/\\/g, "/")}"`,
].join(" ");

console.log("Re-exporting PDF...");
try {
  execSync(cmd, { timeout: 90000, stdio: "inherit" });
  if (fs.existsSync(pdfPath)) {
    const size = fs.statSync(pdfPath).size;
    console.log(`\n✅ PDF updated! Size: ${(size / 1024).toFixed(0)} KB`);
    console.log(`   Path: ${pdfPath}`);
  } else {
    console.error("✗ PDF not found after export");
  }
} catch (e) {
  console.error("✗ Export error:", e.message);
}
