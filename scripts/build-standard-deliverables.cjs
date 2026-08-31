const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell, WidthType } = require("docx");
const { execSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const standardDir = path.join(root, "webfarm-standard");
const brainDir = "C:\\Users\\sulth\\.gemini\\antigravity-ide\\brain\\fa2e4d85-fef9-42cc-b255-dbf964dc64a5";

const blue = "2563EB", dark = "050816", panel = "111827", white = "FFFFFF", muted = "94A3B8";

// Create target folder structures
const folders = [
  "company-profile/pdf", "company-profile/docx", "company-profile/ppt", "company-profile/md",
  "pitch-deck/pdf", "pitch-deck/docx", "pitch-deck/ppt", "pitch-deck/md",
  "sow/pdf", "sow/docx", "sow/ppt", "sow/md",
  "capability-statement/pdf", "capability-statement/docx", "capability-statement/ppt", "capability-statement/md"
];

folders.forEach(f => {
  const dir = path.join(standardDir, f);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Helper to extract clean content from Markdown files
function readMarkdownSource(filename) {
  const filePath = path.join(brainDir, filename);
  if (fs.existsSync(filePath)) {
    return fs.readFileSync(filePath, "utf-8");
  }
  return `# WebFarm Technology\n\nContent draft for ${filename}`;
}

const companyProfileMd = readMarkdownSource("company_profile_copy.md");
const pitchDeckMd = readMarkdownSource("pitch_deck_slides.md");
const salesProposalMd = readMarkdownSource("sales_proposal_template.md");
const capabilityStatementMd = readMarkdownSource("capability_statement.md");

// Write markdown files to target directories
fs.writeFileSync(path.join(standardDir, "company-profile/md/company profile.md"), companyProfileMd);
fs.writeFileSync(path.join(standardDir, "pitch-deck/md/pitch deck.md"), pitchDeckMd);
fs.writeFileSync(path.join(standardDir, "sow/md/sow.md"), salesProposalMd);
fs.writeFileSync(path.join(standardDir, "capability-statement/md/capability statement.md"), capabilityStatementMd);

// Helper to parse markdown into DOCX paragraphs
function parseMdToDocxChildren(mdText) {
  const lines = mdText.split("\n");
  const children = [];
  lines.forEach(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith("# ")) {
      children.push(new Paragraph({ text: trimmed.replace("# ", ""), heading: HeadingLevel.TITLE, spacing: { before: 200, after: 100 } }));
    } else if (trimmed.startsWith("## ")) {
      children.push(new Paragraph({ text: trimmed.replace("## ", ""), heading: HeadingLevel.HEADING_1, spacing: { before: 180, after: 80 } }));
    } else if (trimmed.startsWith("### ")) {
      children.push(new Paragraph({ text: trimmed.replace("### ", ""), heading: HeadingLevel.HEADING_2, spacing: { before: 120, after: 60 } }));
    } else if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      children.push(new Paragraph({ text: "• " + trimmed.slice(2), spacing: { after: 60 } }));
    } else if (trimmed.length > 0) {
      children.push(new Paragraph({ text: trimmed, spacing: { after: 100 } }));
    }
  });
  return children;
}

// Generate DOCX files
async function buildDocx(filename, mdText) {
  const children = parseMdToDocxChildren(mdText);
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Inter", size: 22, color: "0F172A" },
          paragraph: { spacing: { line: 280 } }
        }
      }
    },
    sections: [{ properties: {}, children }]
  });
  const filePath = path.join(standardDir, filename);
  fs.writeFileSync(filePath, await Packer.toBuffer(doc));
}

// Helper to generate slides
function addText(slide, text, x, y, w, h, opts = {}) {
  slide.addText(text, { x, y, w, h, fontFace: "Manrope", color: opts.color || white, fontSize: opts.fontSize || 16, bold: opts.bold || false, margin: 0, breakLine: true, valign: opts.valign || "mid", ...opts });
}

function buildPptx(filename, title, slidesData) {
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "WebFarm Technology";
  pptx.subject = title;
  pptx.title = `WebFarm Technology — ${title}`;
  pptx.company = "WebFarm Technology";

  slidesData.forEach((sData, idx) => {
    const slide = pptx.addSlide();
    slide.background = { color: dark };
    addText(slide, String(idx + 1).padStart(2, "0") + " / " + String(slidesData.length).padStart(2, "0"), 0.72, 0.38, 1.2, 0.25, { fontSize: 9, color: "7992BA" });
    addText(slide, sData.header, 0.72, 0.92, 11.2, 0.65, { fontSize: 28, bold: true });
    slide.addShape(pptx.ShapeType.rect, { x: 0.72, y: 1.72, w: 0.72, h: 0.055, fill: { color: blue }, line: { transparency: 100 } });
    
    if (sData.body) {
      addText(slide, sData.body, 0.72, 1.98, 10.9, 0.55, { fontSize: 14, color: "CBD7EA" });
    }

    if (sData.bullets) {
      const cols = sData.bullets.length > 4 ? 3 : sData.bullets.length === 4 ? 4 : Math.max(2, sData.bullets.length);
      const cw = 11.85 / cols;
      sData.bullets.forEach((bullet, i) => {
        const x = 0.72 + (i % cols) * cw;
        const y = 2.85 + Math.floor(i / cols) * 1.55;
        slide.addShape(pptx.ShapeType.roundRect, { x, y, w: cw - 0.18, h: 1.25, rectRadius: 0.08, fill: { color: panel }, line: { color: "2563EB", transparency: 40 } });
        addText(slide, bullet, x + 0.16, y + 0.13, cw - 0.5, 0.98, { fontSize: 11, color: white, valign: "top" });
      });
    }
  });

  return pptx.writeFile({ fileName: path.join(standardDir, filename) });
}

// HTML-to-PDF headless browser compiler
function compileHtmlToPdf(htmlContent, destPdfPath, landscape = false) {
  const tempHtmlPath = path.join(root, "temp_render.html");
  fs.writeFileSync(tempHtmlPath, htmlContent);

  const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
  const landscapeFlag = landscape ? "--print-to-pdf-no-header --print-to-pdf-landscape" : "--print-to-pdf-no-header";

  try {
    execSync(`& "${edgePath}" --headless --disable-gpu ${landscapeFlag} --print-to-pdf="${destPdfPath}" "${tempHtmlPath}"`, { shell: "powershell.exe" });
    const stats = fs.statSync(destPdfPath);
    console.log(`✅ File compiled: ${destPdfPath} (${stats.size} bytes)`);
  } catch (err) {
    console.error(`❌ Failed to render PDF: ${destPdfPath}`, err);
  } finally {
    if (fs.existsSync(tempHtmlPath)) {
      fs.unlinkSync(tempHtmlPath);
    }
  }
}

// Dynamic Markdown-to-HTML parser with world-class corporate styling
function parseMarkdownToHtml(mdText, landscape = false) {
  const pages = mdText.split("---").map(p => p.trim()).filter(p => p.length > 0);
  let html = `<!doctype html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>WebFarm Technology</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@800;900&display=swap" rel="stylesheet">
    <style>
      @page { size: ${landscape ? "A4 landscape" : "A4"}; margin: 0; }
      body { font-family: 'Inter', sans-serif; background-color: #050816; color: #FFFFFF; margin: 0; padding: 0; }
      .page { 
        width: ${landscape ? "297mm" : "210mm"}; 
        height: ${landscape ? "210mm" : "297mm"}; 
        page-break-after: always; 
        padding: 35mm 25mm 25mm 25mm; 
        box-sizing: border-box; 
        background: radial-gradient(circle at top right, rgba(139,92,246,0.08), transparent 60%), #050816;
        position: relative;
        overflow: hidden;
      }
      .header {
        position: absolute;
        top: 15mm;
        left: 25mm;
        right: 25mm;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid rgba(255,255,255,0.08);
        padding-bottom: 4mm;
      }
      .header-logo {
        font-family: 'Manrope', sans-serif;
        font-weight: 900;
        font-size: 15pt;
        background: linear-gradient(135deg, #2563EB, #8B5CF6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .header-title {
        font-size: 9pt;
        color: #64748B;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        font-weight: 700;
      }
      .footer {
        position: absolute;
        bottom: 15mm;
        left: 25mm;
        right: 25mm;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-top: 1px solid rgba(255,255,255,0.05);
        padding-top: 4mm;
        font-size: 9pt;
        color: #475569;
        font-weight: 600;
      }
      h1, h2, h3 {
        font-family: 'Manrope', sans-serif;
        font-weight: 800;
        margin: 0;
      }
      h1 { font-size: 38pt; color: #FFFFFF; line-height: 1.1; margin-bottom: 4mm; }
      h2 { font-size: 24pt; color: #FFFFFF; margin-bottom: 6mm; }
      h3 { font-size: 16pt; color: #2563EB; margin-bottom: 4mm; }
      p { font-size: 11.5pt; line-height: 1.65; color: #94A3B8; margin-top: 0; margin-bottom: 5mm; }
      ul { margin-top: 0; margin-bottom: 5mm; padding-left: 6mm; }
      li { font-size: 11pt; line-height: 1.65; color: #94A3B8; margin-bottom: 3mm; }
      blockquote { border-left: 4px solid #2563EB; padding-left: 4.5mm; margin: 6mm 0; font-style: italic; color: #E2E8F0; font-size: 12pt; line-height: 1.6; }
      
      /* Layout grids */
      .cover-container { display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; height: 100%; }
      .team-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6mm; margin-top: 8mm; }
      .team-card { background: #111827; border: 1px solid #1E293B; border-radius: 12px; padding: 6mm 4mm; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
      .team-photo { width: 85px; height: 85px; border-radius: 50%; border: 2px solid #2563EB; margin: 0 auto 4mm; overflow: hidden; }
      .team-photo img { width: 100%; height: 100%; object-fit: cover; }
      
      .metric-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; margin-top: 8mm; }
      .metric-card { background: #111827; padding: 6mm; border-radius: 12px; text-align: center; border-left: 4px solid #2563EB; border-top: 1px solid #1E293B; }
      .metric-num { font-size: 32pt; font-weight: 900; color: #FFFFFF; font-family: 'Manrope', sans-serif; }
      
      .timeline-container { display: flex; flex-direction: column; gap: 6mm; margin-top: 8mm; }
      .timeline-item { display: flex; gap: 6mm; }
      .timeline-year { font-family: 'Manrope', sans-serif; font-weight: 900; font-size: 16pt; color: #8B5CF6; width: 25mm; text-align: right; }
      .timeline-content { flex: 1; border-left: 2px solid #1E293B; padding-left: 6mm; }
    </style>
  </head>
  <body>`;

  pages.forEach((pText, index) => {
    const lines = pText.split("\n");
    let isCover = false;
    let pageContent = "";
    let inList = false;
    let pageTitle = "Company Profile";

    // Detect page type and headers
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.includes("Cover Page") || trimmed.includes("Cover")) {
        isCover = true;
      }
      if (trimmed.startsWith("## Page")) {
        const titlePart = trimmed.split(":");
        if (titlePart.length > 1) {
          pageTitle = titlePart[1].trim();
        }
      }
    });

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith("## Page")) {
        // Skip Page divider line in output
        return;
      }

      if (trimmed.startsWith("# ")) {
        pageContent += `<h1 style="background: linear-gradient(135deg, #FFFFFF, #94A3B8); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${trimmed.replace("# ", "")}</h1>`;
      } else if (trimmed.startsWith("## ")) {
        pageContent += `<h2>${trimmed.replace("## ", "")}</h2>`;
      } else if (trimmed.startsWith("### ")) {
        pageContent += `<h3>${trimmed.replace("### ", "")}</h3>`;
      } else if (trimmed.startsWith("#### ")) {
        pageContent += `<h4>${trimmed.replace("#### ", "")}</h4>`;
      } else if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
        if (!inList) {
          pageContent += "<ul>";
          inList = true;
        }
        pageContent += `<li>${trimmed.slice(2)}</li>`;
      } else if (trimmed.startsWith("> ")) {
        pageContent += `<blockquote>${trimmed.replace("> ", "")}</blockquote>`;
      } else if (trimmed.length > 0) {
        if (inList) {
          pageContent += "</ul>";
          inList = false;
        }
        pageContent += `<p>${trimmed}</p>`;
      } else {
        if (inList) {
          pageContent += "</ul>";
          inList = false;
        }
      }
    });

    if (inList) {
      pageContent += "</ul>";
    }

    // Embed team images dynamically
    if (pageContent.includes("Sulthanul Arief") && pageContent.includes("CEO")) {
      pageContent = pageContent.replace("Sulthanul Arief", `<div class="team-photo"><img src="d:/webfarm-technology/public/sulthanul-arief.jpg"></div>Sulthanul Arief`);
    }
    if (pageContent.includes("Gulam Ghouse") && pageContent.includes("Co-Founder")) {
      pageContent = pageContent.replace("Gulam Ghouse", `<div class="team-photo"><img src="d:/webfarm-technology/public/gulam_ghouse.png"></div>Gulam Ghouse`);
    }
    if (pageContent.includes("Syed Sulthan") && pageContent.includes("Product Engineer")) {
      pageContent = pageContent.replace("Syed Sulthan", `<div class="team-photo"><img src="d:/webfarm-technology/public/syed-sultan.jpg"></div>Syed Sulthan`);
    }

    // Header and footer templates for all pages except cover
    const headerHtml = isCover ? "" : `
    <div class="header">
      <div class="header-logo">WF</div>
      <div class="header-title">${pageTitle}</div>
    </div>`;

    const footerHtml = isCover ? "" : `
    <div class="footer">
      <div>WEBFARM TECHNOLOGY</div>
      <div>Page ${index + 1} of ${pages.length}</div>
    </div>`;

    if (isCover) {
      html += `<div class="page"><div class="cover-container">${pageContent}</div></div>`;
    } else {
      html += `<div class="page">${headerHtml}${pageContent}${footerHtml}</div>`;
    }
  });

  html += `</body></html>`;
  return html;
}

async function run() {
  console.log("Generating DOCX files...");
  await buildDocx("company-profile/docx/company profile.docx", companyProfileMd);
  await buildDocx("pitch-deck/docx/pitch deck.docx", pitchDeckMd);
  await buildDocx("sow/docx/sow.docx", salesProposalMd);
  await buildDocx("capability-statement/docx/capability statement.docx", capabilityStatementMd);

  console.log("Generating PPTX presentation decks...");
  
  const companyProfileSlides = [
    { header: "WebFarm Technology", body: "Digital Transformation & Product Engineering Partner", bullets: ["CEO & CTO: Sulthanul Arief", "Co-Founder: Gulam Ghouse", "Product Engineer: Syed Sulthan", "Office: Chennai, Tamil Nadu, India"] }
  ];

  const pitchDeckSlides = [
    { header: "WebFarm Technology", body: "Digital Transformation & Product Engineering Partner", bullets: ["Supporting startups and businesses in India", "Founder-Led, Engineering-Driven Studio"] },
    { header: "Why Digital Transformation Matters", body: "Connecting operational workflows to scalable growth.", bullets: ["Manual work ➔ Delays ➔ Costs", "Automation ➔ Efficiency ➔ Growth"] },
    { header: "Meet the Team", body: "Direct founder interaction, zero account management middle-layers.", bullets: ["Sulthanul Arief: Founder, CEO & CTO", "Gulam Ghouse: Co-Founder", "Syed Sulthan: Product Engineer"] }
  ];

  const sowSlides = [
    { header: "Systems Engineering SOW", body: "Milestones, Scopes, and Investment Tiers.", bullets: ["Phase 1: Discovery & Figma prototypes (30%)", "Phase 2: Core Frontend & Relational Models (40%)", "Phase 3: Integration & Launch (30%)"] }
  ];

  const capabilitySlides = [
    { header: "Capability Statement", body: "Executive overview for enterprise and government procurement.", bullets: ["Core services: Web, mobile & ERP", "Target industries: Manufacturing, logistics & retail", "Key differentiators: Business first & security led"] }
  ];

  await buildPptx("company-profile/ppt/company profile.ppt", "Company Profile", companyProfileSlides);
  await buildPptx("pitch-deck/ppt/pitch deck.ppt", "Pitch Deck", pitchDeckSlides);
  await buildPptx("sow/ppt/sow.ppt", "Statement of Work", sowSlides);
  await buildPptx("capability-statement/ppt/capability statement.ppt", "Capability Statement", capabilitySlides);

  console.log("Compiling PDF assets using headless browser...");
  compileHtmlToPdf(parseMarkdownToHtml(companyProfileMd, false), path.join(standardDir, "company-profile/pdf/company profile.pdf"), false);
  compileHtmlToPdf(parseMarkdownToHtml(pitchDeckMd, true), path.join(standardDir, "pitch-deck/pdf/pitch deck.pdf"), true);
  compileHtmlToPdf(parseMarkdownToHtml(salesProposalMd, false), path.join(standardDir, "sow/pdf/sow.pdf"), false);
  compileHtmlToPdf(parseMarkdownToHtml(capabilityStatementMd, false), path.join(standardDir, "capability-statement/pdf/capability statement.pdf"), false);

  console.log("All deliverables compiled and organized successfully under webfarm-standard/!");
}

run().catch(console.error);
