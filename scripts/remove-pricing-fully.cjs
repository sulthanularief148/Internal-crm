const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const destDir = "D:\\webfarm-technology\\webfarm-standard\\zeko-proposal";
const finalHtml = path.join(destDir, "zeko-proposal-final.html");
const pitchDeckHtml = path.join(destDir, "Zeko-Groups-Pitch-Deck.html");

// ─── 1. UPDATE PROPOSAL HTML ────────────────────────────────────────────────
if (fs.existsSync(finalHtml)) {
  let html = fs.readFileSync(finalHtml, "utf8");

  // Remove the Page 9 pricing/ROI section entirely
  // It starts with <!-- PAGE 9: PRICING & ROI --> and ends right before <!-- PAGE 10: CTA / CLOSING -->
  const p9Start = html.indexOf("<!-- PAGE 9: PRICING & ROI -->");
  const p9End = html.indexOf("<!-- PAGE 10: CTA / CLOSING -->");

  if (p9Start !== -1 && p9End !== -1) {
    const beforeP9 = html.substring(0, p9Start);
    const afterP9 = html.substring(p9End);
    
    // Combine them, renaming PAGE 10 to PAGE 9
    html = beforeP9 + afterP9.replace("<!-- PAGE 10: CTA / CLOSING -->", "<!-- PAGE 9: CTA / CLOSING -->");
    console.log("✓ Removed Page 9 (Pricing/ROI) section from proposal HTML");
  } else {
    console.log("⚠️ Could not locate Page 9 section marker.");
  }

  // Renumber the CTA page footer from Page 10 to Page 09
  html = html.replace(/<span>Page 10<\/span>/g, "<span>Page 09</span>");
  html = html.replace(/Page 10<\/span>/g, "Page 09</span>");

  fs.writeFileSync(finalHtml, html, "utf8");
  console.log("✓ Saved updated proposal HTML");
}

// ─── 2. UPDATE PITCH DECK HTML ──────────────────────────────────────────────
if (fs.existsSync(pitchDeckHtml)) {
  let html = fs.readFileSync(pitchDeckHtml, "utf8");

  // Remove Slide 10 and Slide 11 entirely
  const s10Start = html.indexOf("<!-- S10: ROI / PRICING -->");
  const s12Start = html.indexOf("<!-- S12: CTA -->");

  if (s10Start !== -1 && s12Start !== -1) {
    const beforeS10 = html.substring(0, s10Start);
    const afterS12 = html.substring(s12Start);

    // Combine them, renaming Slide 12 to Slide 10
    html = beforeS10 + afterS12.replace('<!-- S12: CTA -->\n  <div class="slide s-dark" data-s="12">', '<!-- S10: CTA -->\n  <div class="slide s-dark" data-s="10">');
    console.log("✓ Removed Slide 10 and 11 from Pitch Deck HTML");
  } else {
    console.log("⚠️ Could not locate Slide 10 or Slide 12 markers in Pitch Deck.");
  }

  // Update total slides text from 12 to 10
  html = html.replace(/01 \/ 12/g, "01 / 10");
  html = html.replace(/1 \/ 12/g, "1 / 10");
  html = html.replace(/total = slides.length;/g, "total = 10;"); // lock total slides to 10
  html = html.replace(/ctr">1 \/ 12/g, 'ctr">1 / 10');
  html = html.replace(/sb">01 \/ 12/g, 'sb">01 / 10');

  // Update phone number on the CTA slide
  html = html.replace(/98765 43210/g, "82485 66678");

  fs.writeFileSync(pitchDeckHtml, html, "utf8");
  console.log("✓ Saved updated Pitch Deck HTML");
}

// ─── 3. RE-EXPORT PROPOSAL PDF ──────────────────────────────────────────────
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

console.log("Re-exporting PDF to:", pdfPath);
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
