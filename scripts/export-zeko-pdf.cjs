const { execSync } = require("child_process");
const fs = require("fs");

const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const htmlPath = "D:\\webfarm-technology\\webfarm-standard\\zeko-proposal\\zeko-proposal.html";
const pdfPath = "D:\\webfarm-technology\\webfarm-standard\\zeko-proposal\\Zeko-Groups-Digital-Proposal-WebFarm.pdf";

const cmd = [
  '"' + edgePath + '"',
  "--headless",
  "--disable-gpu",
  "--run-all-compositor-stages-before-draw",
  '--print-to-pdf="' + pdfPath + '"',
  '"file:///' + htmlPath.replace(/\\/g, "/") + '"'
].join(" ");

console.log("Running:", cmd);

try {
  execSync(cmd, { timeout: 60000, stdio: "inherit" });
  if (fs.existsSync(pdfPath)) {
    const size = fs.statSync(pdfPath).size;
    console.log("✅ PDF created! Size:", (size / 1024).toFixed(1) + " KB");
  } else {
    console.log("⚠️ Command ran but PDF not found at expected path.");
    // Check current dir
    const files = fs.readdirSync(process.cwd()).filter(f => f.endsWith(".pdf"));
    console.log("PDFs in current dir:", files);
  }
} catch (e) {
  console.error("❌ Error:", e.message);
}
