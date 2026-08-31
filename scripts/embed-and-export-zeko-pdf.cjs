const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const destDir = "D:\\webfarm-technology\\webfarm-standard\\zeko-proposal";

// Read base64 encoded images
const logoWhiteB64 = fs.readFileSync(path.join(destDir, "logo-white.b64"), "utf8").trim();
const logoDarkB64 = fs.readFileSync(path.join(destDir, "logo-dark.b64"), "utf8").trim();
const founderB64 = fs.readFileSync(path.join(destDir, "founder.b64"), "utf8").trim();

const logoWhiteSrc = `data:image/svg+xml;base64,${logoWhiteB64}`;
const logoDarkSrc = `data:image/svg+xml;base64,${logoDarkB64}`;
const founderSrc = `data:image/jpeg;base64,${founderB64}`;

// Read the existing proposal HTML
let html = fs.readFileSync(path.join(destDir, "zeko-proposal.html"), "utf8");

// Replace all relative and file:// image references with base64 data URIs
// Logo white (used on dark backgrounds)
html = html.replace(/src="[^"]*logo-white\.svg[^"]*"/g, `src="${logoWhiteSrc}"`);
// Logo dark (used on light backgrounds)
html = html.replace(/src="[^"]*logo\.svg[^"]*"/g, `src="${logoDarkSrc}"`);
// Founder photo
html = html.replace(/src="[^"]*sulthanul-arief\.jpg[^"]*"/g, `src="${founderSrc}"`);

// Write the updated HTML
const updatedHtmlPath = path.join(destDir, "zeko-proposal-final.html");
fs.writeFileSync(updatedHtmlPath, html, "utf8");
console.log("✓ Updated HTML written:", updatedHtmlPath);

// Export to PDF
const pdfPath = path.join(destDir, "Zeko-Groups-Digital-Proposal-WebFarm.pdf");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

const cmd = [
  `"${edgePath}"`,
  "--headless",
  "--disable-gpu",
  "--run-all-compositor-stages-before-draw",
  `--print-to-pdf="${pdfPath}"`,
  `"file:///${updatedHtmlPath.replace(/\\/g, "/")}"`,
].join(" ");

console.log("Exporting PDF...");
try {
  execSync(cmd, { timeout: 90000, stdio: "inherit" });
  if (fs.existsSync(pdfPath)) {
    const size = fs.statSync(pdfPath).size;
    console.log(`\n✅ PDF exported! Size: ${(size / 1024).toFixed(0)} KB`);
    console.log(`   Path: ${pdfPath}`);
  } else {
    console.error("✗ PDF not found after export");
  }
} catch (e) {
  console.error("✗ Export error:", e.message);
}

// Clean up temp base64 files
["logo-white.b64", "logo-dark.b64", "founder.b64"].forEach(f => {
  try { fs.unlinkSync(path.join(destDir, f)); } catch(_) {}
});
console.log("✓ Temp files cleaned up");
