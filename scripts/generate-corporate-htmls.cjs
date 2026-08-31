const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const destDir = path.join(root, "webfarm-standard");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

// Ensure destination subdirectories exist
const docFolders = [
  "company-profile",
  "capability-statement",
  "pitch-deck",
  "service-catalogue",
  "portfolio",
  "sales-proposal",
  "sow",
  "quotation",
  "invoice",
  "contract",
  "onboarding-form"
];

docFolders.forEach(folder => {
  const dir = path.join(destDir, folder);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Shared premium corporate styling (Obsidian, navy, and electric blue gradients)
const sharedCss = `
  @page { margin: 0; }
  body {
    font-family: 'Inter', sans-serif;
    background-color: #050816;
    color: #F1F5F9;
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    width: 210mm;
    height: 297mm;
    page-break-after: always;
    position: relative;
    box-sizing: border-box;
    padding: 35mm 22mm 25mm 22mm;
    background: radial-gradient(circle at top right, rgba(37,99,235,0.06), transparent 50%), 
                radial-gradient(circle at bottom left, rgba(139,92,246,0.04), transparent 50%),
                #050816;
    overflow: hidden;
  }
  .page-slide {
    width: 297mm;
    height: 210mm;
    page-break-after: always;
    position: relative;
    box-sizing: border-box;
    padding: 30mm 25mm 25mm 25mm;
    background: radial-gradient(circle at top right, rgba(37,99,235,0.07), transparent 60%), #050816;
    overflow: hidden;
  }
  .header {
    position: absolute;
    top: 15mm;
    left: 22mm;
    right: 22mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-b: 1px solid rgba(255,255,255,0.08);
    border-bottom: 1px solid rgba(255,255,255,0.08);
    padding-bottom: 4mm;
  }
  .header-slide {
    position: absolute;
    top: 15mm;
    left: 25mm;
    right: 25mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    padding-bottom: 3mm;
  }
  .logo-text {
    font-family: 'Manrope', sans-serif;
    font-weight: 900;
    font-size: 13.5pt;
    letter-spacing: -0.02em;
    background: linear-gradient(135deg, #2563EB, #8B5CF6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    display: flex;
    align-items: center;
    gap: 2mm;
  }
  .logo-monogram {
    width: 6mm;
    height: 6mm;
    background: linear-gradient(135deg, #2563EB, #8B5CF6);
    border-radius: 1.5mm;
    display: inline-block;
  }
  .header-tag {
    font-size: 8.5pt;
    color: #64748B;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    font-weight: 700;
  }
  .footer {
    position: absolute;
    bottom: 15mm;
    left: 22mm;
    right: 22mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid rgba(255,255,255,0.05);
    padding-top: 4mm;
    font-size: 8pt;
    color: #475569;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .footer-slide {
    position: absolute;
    bottom: 15mm;
    left: 25mm;
    right: 25mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid rgba(255,255,255,0.05);
    padding-top: 3mm;
    font-size: 8pt;
    color: #475569;
    font-weight: 600;
    text-transform: uppercase;
  }
  
  /* Typography & Hierarchy */
  h1, h2, h3, h4 {
    font-family: 'Manrope', sans-serif;
    font-weight: 800;
    margin: 0;
  }
  h1 {
    font-size: 34pt;
    line-height: 1.15;
    background: linear-gradient(135deg, #FFFFFF, #94A3B8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 6mm;
  }
  h2 { font-size: 21pt; color: #FFFFFF; margin-bottom: 5mm; font-weight: 800; letter-spacing: -0.01em; }
  h3 { font-size: 14pt; color: #2563EB; margin-bottom: 3.5mm; font-weight: 700; }
  h4 { font-size: 11pt; color: #F1F5F9; margin-bottom: 2mm; font-weight: 700; }
  p { font-size: 10.5pt; line-height: 1.6; color: #94A3B8; margin-top: 0; margin-bottom: 4.5mm; }
  ul { margin-top: 0; margin-bottom: 4.5mm; padding-left: 5mm; }
  li { font-size: 10pt; line-height: 1.6; color: #94A3B8; margin-bottom: 2mm; }
  blockquote {
    border-left: 3px solid #2563EB;
    padding-left: 4mm;
    margin: 5mm 0;
    font-style: italic;
    color: #E2E8F0;
    font-size: 11pt;
    line-height: 1.55;
  }
  
  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 6mm;
    font-size: 9.5pt;
  }
  th {
    background-color: #111827;
    color: #FFFFFF;
    font-weight: 700;
    text-transform: uppercase;
    font-size: 8pt;
    letter-spacing: 0.05em;
    padding: 3.5mm 4mm;
    text-align: left;
    border-bottom: 2px solid #1E293B;
  }
  td {
    padding: 3.5mm 4mm;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    color: #94A3B8;
  }
  tr:hover td {
    color: #FFFFFF;
    background-color: rgba(255,255,255,0.01);
  }
  
  /* Grids & Panels */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 5mm; }
  .grid-4 { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 4mm; }
  
  .panel-card {
    background: #0f172a;
    border: 1px solid rgba(255,255,255,0.04);
    border-radius: 8mm;
    padding: 6mm;
    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  }
  .panel-card h4 {
    color: #2563EB;
    margin-bottom: 2mm;
    font-size: 11.5pt;
  }
  
  /* Cover page visual structures */
  .cover-box {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
    padding: 20mm 5mm;
  }
  .cover-top {
    display: flex;
    align-items: center;
    gap: 3mm;
  }
  .cover-mid {
    text-align: left;
  }
  .cover-mid h1 {
    font-size: 42pt;
    font-weight: 900;
    line-height: 1.1;
    margin-bottom: 4mm;
    background: linear-gradient(135deg, #FFFFFF, #64748B);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .cover-mid p {
    font-size: 15pt;
    color: #2563EB;
    font-family: 'Manrope', sans-serif;
    font-weight: 700;
    margin-bottom: 2mm;
  }
  .cover-mid span {
    font-size: 11pt;
    color: #475569;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  .cover-bottom {
    border-top: 1px solid rgba(255,255,255,0.08);
    padding-top: 8mm;
    display: flex;
    justify-content: space-between;
    font-size: 9.5pt;
    color: #64748B;
    font-weight: 500;
  }
  
  /* Key highlights timeline & metrics */
  .metric-block {
    text-align: center;
    background: #0f172a;
    padding: 6mm 4mm;
    border-radius: 6mm;
    border: 1px solid rgba(255,255,255,0.03);
    border-left: 3px solid #2563EB;
  }
  .metric-block .num {
    font-size: 26pt;
    font-weight: 900;
    color: #FFFFFF;
    font-family: 'Manrope', sans-serif;
    margin-bottom: 1.5mm;
  }
  .metric-block .lbl {
    font-size: 8.5pt;
    color: #64748B;
    text-transform: uppercase;
    font-weight: 700;
    letter-spacing: 0.05em;
  }
  
  .timeline-flow {
    display: flex;
    flex-direction: column;
    gap: 4mm;
    margin-top: 5mm;
  }
  .timeline-row {
    display: flex;
    gap: 6mm;
  }
  .timeline-left {
    font-family: 'Manrope', sans-serif;
    font-weight: 800;
    font-size: 12pt;
    color: #8B5CF6;
    width: 20mm;
    text-align: right;
  }
  .timeline-right {
    flex: 1;
    border-left: 2px solid rgba(255,255,255,0.08);
    padding-left: 5mm;
    padding-bottom: 2mm;
  }
  
  /* Team photos */
  .team-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: 2px solid #2563EB;
    overflow: hidden;
    margin-bottom: 3.5mm;
    display: inline-block;
  }
  .team-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  /* Forms, invoices and quotations styling */
  .form-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 4mm;
    gap: 4mm;
  }
  .form-col {
    flex: 1;
  }
  .form-label {
    font-size: 8pt;
    font-weight: 700;
    text-transform: uppercase;
    color: #64748B;
    margin-bottom: 1.5mm;
    letter-spacing: 0.05em;
  }
  .form-input-placeholder {
    background-color: #0f172a;
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 3mm;
    height: 9mm;
    padding: 0 3mm;
    display: flex;
    align-items: center;
    color: #475569;
    font-size: 9pt;
    font-weight: 500;
  }
  .form-textarea-placeholder {
    background-color: #0f172a;
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 3mm;
    height: 22mm;
    padding: 2.5mm 3mm;
    color: #475569;
    font-size: 9pt;
    font-weight: 500;
  }
  .checkbox-placeholder {
    width: 4.5mm;
    height: 4.5mm;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 1mm;
    display: inline-block;
    vertical-align: middle;
    margin-right: 2mm;
  }
  
  .bill-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8mm;
    font-size: 10pt;
  }
  .bill-col {
    width: 45%;
  }
  .bill-label {
    font-size: 8pt;
    font-weight: 700;
    text-transform: uppercase;
    color: #2563EB;
    margin-bottom: 2mm;
  }
  .bill-total-card {
    background: #0f172a;
    border: 1px solid rgba(255,255,255,0.04);
    border-radius: 4mm;
    padding: 4mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 6mm;
  }
`;

// Helper to wrap the page in head and script structures
function createHtmlDocument(title, pagesContent, landscape = false) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>WebFarm Technology — ${title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@700;800;900&display=swap" rel="stylesheet">
  <style>
    ${sharedCss}
  </style>
</head>
<body>
  ${pagesContent}
</body>
</html>`;
}

// Helper to generate cover page A4 HTML
function makeCoverHtml(title, subtitle) {
  return `
  <div class="page">
    <div class="cover-box">
      <div class="cover-top">
        <div class="logo-monogram"></div>
        <div class="logo-text" style="-webkit-text-fill-color: initial; color: #FFFFFF;">WEBFARM TECHNOLOGY</div>
      </div>
      <div class="cover-mid">
        <span>Corporate Scoping Portfolio</span>
        <h1>${title}</h1>
        <p>${subtitle}</p>
        <div style="width: 15mm; h: 1.5mm; height: 1.5mm; background-color: #2563EB; margin-top: 5mm; border-radius: 0.5mm;"></div>
      </div>
      <div class="cover-bottom">
        <div>WEBFARMTECH.COM</div>
        <div>CHENNAI, TAMIL NADU, INDIA</div>
        <div>CONFIDENTIAL · 2026</div>
      </div>
    </div>
  </div>`;
}

// Helper for A4 headers & footers
function getHeaderFooterHtml(docTitle, pageIndex, totalPages) {
  return {
    header: `
    <div class="header">
      <div class="logo-text"><div class="logo-monogram"></div>WEBFARM</div>
      <div class="header-tag">${docTitle}</div>
    </div>`,
    footer: `
    <div class="footer">
      <div>WEBFARM TECHNOLOGY</div>
      <div>Page ${pageIndex} of ${totalPages}</div>
    </div>`
  };
}

// Compile HTML to PDF using Headless Edge
function compileHtmlToPdf(htmlContent, destPdfPath, landscape = false) {
  const tempHtmlPath = path.join(root, "temp_render.html");
  fs.writeFileSync(tempHtmlPath, htmlContent);

  const landscapeFlag = landscape ? "--print-to-pdf-no-header --print-to-pdf-landscape" : "--print-to-pdf-no-header";

  try {
    execSync(`& "${edgePath}" --headless --disable-gpu ${landscapeFlag} --print-to-pdf="${destPdfPath}" "${tempHtmlPath}"`, { shell: "powershell.exe" });
    const stats = fs.statSync(destPdfPath);
    console.log(`✅ Document compiled: ${destPdfPath} (${stats.size} bytes)`);
  } catch (err) {
    console.error(`❌ Failed to compile PDF: ${destPdfPath}`, err);
  } finally {
    if (fs.existsSync(tempHtmlPath)) {
      fs.unlinkSync(tempHtmlPath);
    }
  }
}

// ────────────────────────────────────────────────────────
// 1. EXECUTIVE COMPANY PROFILE (22 Pages)
// ────────────────────────────────────────────────────────
function buildCompanyProfile() {
  const title = "Executive Company Profile";
  let content = makeCoverHtml("Executive Company Profile", "Digital Transformation & Product Engineering Partner");
  
  const totalPages = 22;
  
  // Page 2: Executive Message
  let pageHeaderFooter = getHeaderFooterHtml(title, 2, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Executive Message</h2>
    <p class="subtitle" style="font-size: 13pt; color: #2563EB; margin-bottom: 6mm; font-weight: 600;">Streamlining Business Operations through Engineering Craftsmanship</p>
    <blockquote>
      "At WebFarm Technology, we operate as a focused, founder-led product engineering partner. We believe that software systems should simplify your everyday work—not add to it.
      <br><br>
      We partner with early-stage startups and growing businesses in India to design clean, secure, and reliable software. When you work with us, you communicate directly with the builders. Let's map your next system with clarity and precision."
    </blockquote>
    <p style="margin-top: 10mm;">
      <strong style="color: #FFFFFF; display: block; font-size: 11pt;">Sulthanul Arief</strong>
      <span style="font-size: 9pt; color: #64748B; font-weight: bold; text-transform: uppercase;">Founder, CEO & CTO, WebFarm Technology</span>
    </p>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 3: Meet the Founder
  pageHeaderFooter = getHeaderFooterHtml(title, 3, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Our Founder's Story</h2>
    <div style="display: flex; gap: 8mm; margin-top: 8mm;">
      <div style="flex: 1;">
        <h3>Technical Strategy & Vision</h3>
        <p>Led by Sulthanul Arief, WebFarm was founded with the conviction that software should be built with clear, maintainable craftsmanship. Arief leads the technical strategy and product design.</p>
        <h3>Why WebFarm was Founded</h3>
        <p>The goal is to provide a tight-knit engineering partner that cuts through typical agency overhead and delivers direct results to business stakeholders.</p>
        <h3>Why Engineering Matters</h3>
        <p>We focus on data system integrity and performance, making sure your systems run smoothly without bloated dependencies.</p>
      </div>
      <div style="width: 60mm; text-align: center;">
        <div style="width: 50mm; height: 65mm; border: 1px solid rgba(255,255,255,0.08); border-radius: 4mm; overflow:hidden; margin: 0 auto; background-color: #111827;">
          <img src="d:/webfarm-technology/public/sulthanul-arief.jpg" style="width: 100%; height: 100%; object-fit: cover;">
        </div>
        <p style="margin-top: 3mm; font-size: 9.5pt;"><strong style="color:#FFFFFF;">Sulthanul Arief</strong><br><span style="font-size: 8pt; color:#64748B;">Founder & CTO</span></p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 4: Meet our Core Team
  pageHeaderFooter = getHeaderFooterHtml(title, 4, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Small, Focused, Founder-Led Team</h2>
    <p>By keeping our core operations thin, we eliminate communication overhead. You coordinate directly with engineers who understand code integrity.</p>
    <div class="grid-3" style="margin-top: 10mm;">
      <div class="panel-card" style="text-align: center;">
        <div class="team-avatar"><img src="d:/webfarm-technology/public/sulthanul-arief.jpg"></div>
        <h4>Sulthanul Arief</h4>
        <p style="font-size: 8.5pt; color: #64748B; font-weight: bold; margin-bottom: 2mm;">Founder, CEO & CTO</p>
        <p style="font-size: 9pt; line-height: 1.4;">Directs technical strategy, relational modeling, and core architecture.</p>
        <span style="font-size: 8.5pt; color: #2563EB; font-family: monospace;">arief@webfarmtech.com</span>
      </div>
      <div class="panel-card" style="text-align: center;">
        <div class="team-avatar"><img src="d:/webfarm-technology/public/gulam_ghouse.png"></div>
        <h4>Gulam Ghouse</h4>
        <p style="font-size: 8.5pt; color: #64748B; font-weight: bold; margin-bottom: 2mm;">Co-Founder</p>
        <p style="font-size: 9pt; line-height: 1.4;">Coordinates business relations, project scoping, and accounts management.</p>
        <span style="font-size: 8.5pt; color: #2563EB; font-family: monospace;">gulam@webfarmtech.com</span>
      </div>
      <div class="panel-card" style="text-align: center;">
        <div class="team-avatar"><img src="d:/webfarm-technology/public/syed-sultan.jpg"></div>
        <h4>Syed Sulthan</h4>
        <p style="font-size: 8.5pt; color: #64748B; font-weight: bold; margin-bottom: 2mm;">Product Engineer</p>
        <p style="font-size: 9pt; line-height: 1.4;">Spearheads front-end development, API routers, and logistics tracking.</p>
        <span style="font-size: 8.5pt; color: #2563EB; font-family: monospace;">syed@webfarmtech.com</span>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 5: Why Startups & Growing Businesses Choose Us
  pageHeaderFooter = getHeaderFooterHtml(title, 5, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Direct Access. Zero Overhead.</h2>
    <p style="margin-bottom: 8mm;">Traditional agencies add layers of account managers that dilute technical details. We provide direct access to the team building your software.</p>
    <div style="display: flex; flex-direction: column; gap: 5mm;">
      <div class="panel-card" style="border-left: 3px solid #2563EB;">
        <h4>Direct Developer Communication</h4>
        <p style="margin: 0; font-size: 9.5pt;">Communicate directly with engineers. This ensures technical specifications, scope edits, and business feedback are executed accurately without delay.</p>
      </div>
      <div class="panel-card" style="border-left: 3px solid #2563EB;">
        <h4>Rapid MVP Prototyping Sprints</h4>
        <p style="margin: 0; font-size: 9.5pt;">We map operations in Figma and deliver functional codebase prototypes within weeks. This lets stakeholders validate interactions and layouts early.</p>
      </div>
      <div class="panel-card" style="border-left: 3px solid #2563EB;">
        <h4>Modular, Handover-Ready Codebases</h4>
        <p style="margin: 0; font-size: 9.5pt;">We build using clean, documented React, Next.js, and TypeScript. Your codebase remains maintainable, meaning external teams can scale it easily.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 6: Our Journey (Corporate Timeline)
  pageHeaderFooter = getHeaderFooterHtml(title, 6, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>From Foundation to Future</h2>
    <p>A timeline of our development milestones as we construct core operational software systems:</p>
    <div class="timeline-flow" style="margin-top: 8mm;">
      <div class="timeline-row">
        <div class="timeline-left">2025</div>
        <div class="timeline-right">
          <h4>Foundation & Launch</h4>
          <p style="margin: 0; font-size: 9.5pt;">WebFarm Technology is founded in Tamil Nadu, India. Deployed the corporate portal with search engine configurations.</p>
        </div>
      </div>
      <div class="timeline-row">
        <div class="timeline-left">Q3 2025</div>
        <div class="timeline-right">
          <h4>Custom CRM & Onboarding</h4>
          <p style="margin: 0; font-size: 9.5pt;">Designed and deployed our custom lead-intake database CRM to manage incoming scoping briefs.</p>
        </div>
      </div>
      <div class="timeline-row">
        <div class="timeline-left">Q1 2026</div>
        <div class="timeline-right">
          <h4>Enterprise ERP Planning</h4>
          <p style="margin: 0; font-size: 9.5pt;">Initiated data design and normalized table modeling for FusionERP, our core resource management software.</p>
        </div>
      </div>
      <div class="timeline-row">
        <div class="timeline-left">Q3 2026</div>
        <div class="timeline-right">
          <h4>DropTaxi Fleet Dispatch MVP</h4>
          <p style="margin: 0; font-size: 9.5pt;">Developed coordinate routing caching workflows to optimize vehicle tracking and fare calculations.</p>
        </div>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 7: Core Scoping Metrics (Our Numbers)
  pageHeaderFooter = getHeaderFooterHtml(title, 7, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>True Engineering Metrics</h2>
    <p style="margin-bottom: 8mm;">We track our capacity through concrete project requirements, avoiding inflated marketing stats:</p>
    <div class="grid-2" style="gap: 6mm; margin-top: 6mm;">
      <div class="metric-block">
        <div class="num">5+</div>
        <div class="lbl">Core Corporate Services</div>
      </div>
      <div class="metric-block">
        <div class="num">10+</div>
        <div class="lbl">Technologies Mastered</div>
      </div>
      <div class="metric-block">
        <div class="num">20+</div>
        <div class="lbl">Software Modules Designed</div>
      </div>
      <div class="metric-block">
        <div class="num">50+</div>
        <div class="lbl">Architecture Documents Written</div>
      </div>
    </div>
    <div class="panel-card" style="margin-top: 8mm; text-align: center;">
      <p style="margin: 0; color: #FFFFFF; font-weight: 600;">Currently in Active Development: <strong>2 Internal SaaS Solutions</strong> (FusionERP & DropTaxi Dispatch)</p>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 8: Our Services
  pageHeaderFooter = getHeaderFooterHtml(title, 8, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Business Automation & Engineering Services</h2>
    <p style="margin-bottom: 8mm;">We align custom software with specific operational goals, focusing on systems that save time and reduce manual entry errors.</p>
    <div class="grid-2" style="gap: 6mm;">
      <div class="panel-card">
        <h4>01 / Web Portals</h4>
        <p style="margin:0; font-size: 9.5pt;">Custom client portals and administrative dashboards designed to coordinate operational data in real-time.</p>
      </div>
      <div class="panel-card">
        <h4>02 / Mobile Products</h4>
        <p style="margin:0; font-size: 9.5pt;">Offline-ready mobile applications built to keep logistics, field reports, and coordinates synced.</p>
      </div>
      <div class="panel-card">
        <h4>03 / Enterprise ERP</h4>
        <p style="margin:0; font-size: 9.5pt;">Modular operations software designed to unify accounting, payroll, and stock levels.</p>
      </div>
      <div class="panel-card">
        <h4>04 / AI Integrations</h4>
        <p style="margin:0; font-size: 9.5pt;">Conversational documents indexing and ticket routing models to handle repetitive administrative workloads.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 9: Custom Web Application Engineering
  pageHeaderFooter = getHeaderFooterHtml(title, 9, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Performance-Optimized Web Applications</h2>
    <p>We build web portals and responsive dashboards that load in milliseconds and keep data organized.</p>
    <h3>Our Technical Standard</h3>
    <ul>
      <li><strong>Pre-Rendered Routers</strong>: We structure front-ends using static pre-rendering to speed up page loads and ensure smooth indexing.</li>
      <li><strong>State Integrity</strong>: Client-side state hooks keep UI elements in sync with databases without reloading.</li>
      <li><strong>Form Protection</strong>: We sanitize input fields to block malicious scripts and SQL injection.</li>
    </ul>
    <div class="panel-card" style="margin-top: 6mm;">
      <p style="margin: 0; font-style: italic; font-size: 9.5pt;">"We build using TypeScript and React to ensure your web systems are structurally sound and ready for high-user scaling."</p>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 10: Mobile Product Development
  pageHeaderFooter = getHeaderFooterHtml(title, 10, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Offline-Aware Mobile Engineering</h2>
    <p>We build mobile applications that help field teams log coordinate updates and sync data reliably.</p>
    <h3>Our Engineering Focus</h3>
    <ul>
      <li><strong>Offline local data caches</strong>: Enforce sync protocols so field agents can input logs in low-network regions. Data uploads automatically when reconnected.</li>
      <li><strong>Minimal Battery Drain</strong>: Optimized API polling and background requests ensure field devices run efficiently.</li>
      <li><strong>Cross-Platform Codebases</strong>: We build using unified codebases, delivering updates to iOS and Android stores simultaneously.</li>
    </ul>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 11: Enterprise ERP & CRM Architectures
  pageHeaderFooter = getHeaderFooterHtml(title, 11, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Centralized Relational Operations</h2>
    <p>We build custom administrative platforms that centralize payroll, CRM, and inventory tracking without per-user licensing fees.</p>
    <h3>Relational Data Modeling</h3>
    <p>We model data tables using strict relational schemas to prevent record fragmentation. This ensures that when a transaction is logged at the point of sale (POS), stock counts and financial registers update instantly.</p>
    <h3>Role-Based Permissions</h3>
    <p>We structure system workspaces with clear role boundaries, ensuring that sensitive financial records, payroll summaries, and audit logs are only accessible to authorized administrators.</p>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 12: Why Clients Choose WebFarm Technology
  pageHeaderFooter = getHeaderFooterHtml(title, 12, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>A Business-First Engineering Partner</h2>
    <p style="margin-bottom: 6mm;">We focus on build quality and project transparency rather than marketing claims:</p>
    <table style="margin-top: 4mm;">
      <thead>
        <tr>
          <th style="width: 35%;">What We Offer</th>
          <th>What It Means for Your Business</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Business-First Consulting</strong></td>
          <td>We map software structures to your commercial goals, focusing on saving team hours.</td>
        </tr>
        <tr>
          <td><strong>Transparent Milestones</strong></td>
          <td>Access staging links to monitor codebase development in real-time.</td>
        </tr>
        <tr>
          <td><strong>Maintainable Standards</strong></td>
          <td>Clean, type-safe repositories that external teams can easily read and extend.</td>
        </tr>
        <tr>
          <td><strong>Security Protocols</strong></td>
          <td>Active data sanitization, secure hashing, and daily backup configurations.</td>
        </tr>
      </tbody>
    </table>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 13: Delivery Process
  pageHeaderFooter = getHeaderFooterHtml(title, 13, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Transparent Milestones</h2>
    <p>We split project progress into 6 clear milestones to ensure alignment:</p>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-top: 5mm;">
      <div class="panel-card" style="padding: 4.5mm;">
        <h4>01 / Discover</h4>
        <p style="margin:0; font-size: 9pt;">Analyze processes, map data flows, and scope requirements.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4>02 / Design</h4>
        <p style="margin:0; font-size: 9pt;">Create interactive Figma wireframes to validate layouts.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4>03 / Develop</h4>
        <p style="margin:0; font-size: 9pt;">Write modular code components and secure REST API paths.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4>04 / Test</h4>
        <p style="margin:0; font-size: 9pt;">Perform automated testing and manual QA regression sweeps.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4>05 / Deploy</h4>
        <p style="margin:0; font-size: 9pt;">Deploy to secure cloud VPS host servers with active SSL.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4>06 / Support</h4>
        <p style="margin:0; font-size: 9pt;">Deliver complete system handovers and support SLAs.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 14: Quality Assurance & Standards
  pageHeaderFooter = getHeaderFooterHtml(title, 14, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Consistent and Verified Quality</h2>
    <p>We follow strict engineering practices to keep codebases stable and prevent build failures:</p>
    <div style="display: flex; flex-direction: column; gap: 4.5mm; margin-top: 6mm;">
      <div class="panel-card" style="border-left: 3px solid #8B5CF6;">
        <h4 style="color: #8B5CF6;">Strict Type Definitions</h4>
        <p style="margin: 0; font-size: 9.5pt;">We enforce type safety across all database queries and UI templates, preventing parameter references from breaking during compile time.</p>
      </div>
      <div class="panel-card" style="border-left: 3px solid #8B5CF6;">
        <h4 style="color: #8B5CF6;">Automated Lint Checks</h4>
        <p style="margin: 0; font-size: 9.5pt;">Every codebase runs automated linter audits before commits, keeping code styles clean and consistent across the team.</p>
      </div>
      <div class="panel-card" style="border-left: 3px solid #8B5CF6;">
        <h4 style="color: #8B5CF6;">Manual Regression Sweeps</h4>
        <p style="margin: 0; font-size: 9.5pt;">We run manual usability checks on different screen resolutions before deploying version updates, ensuring layouts align properly on all devices.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 15: Security & Compliance Commitments
  pageHeaderFooter = getHeaderFooterHtml(title, 15, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Secure-by-Design Applications</h2>
    <p>We build security directly into our application architecture, rather than treating it as an afterthought:</p>
    <div style="display: flex; flex-direction: column; gap: 5mm; margin-top: 6mm;">
      <div class="panel-card">
        <h4>01 / Encrypted Data Transmission</h4>
        <p style="margin:0; font-size: 9.5pt;">All database API routes run over secure HTTPS channels, sanitizing form inputs to prevent SQL injections or scripting attacks.</p>
      </div>
      <div class="panel-card">
        <h4>02 / Credential Protection</h4>
        <p style="margin:0; font-size: 9.5pt;">We use secure, standard password hashing methods for all database records, preventing plain-text credential leaks.</p>
      </div>
      <div class="panel-card">
        <h4>03 / Automatic Data Backups</h4>
        <p style="margin:0; font-size: 9.5pt;">We configure cron scripts to run daily, automated backups to secure, off-site cloud storage, ensuring operations can recover quickly from failures.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 16: Engagement & Partnership Models
  pageHeaderFooter = getHeaderFooterHtml(title, 16, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Flexible Engagement Models</h2>
    <p style="margin-bottom: 8mm;">We structure our collaboration to fit your project timeline, offering transparent payment milestones:</p>
    <div class="grid-3" style="gap: 5mm;">
      <div class="panel-card" style="border-top: 3px solid #2563EB;">
        <h4>Dedicated Capacity</h4>
        <p style="font-size: 9pt; line-height: 1.5; margin-bottom: 0;">Reserve regular engineering hours for continuous system updates and features iteration.</p>
      </div>
      <div class="panel-card" style="border-top: 3px solid #2563EB;">
        <h4>Fixed-Scope Milestones</h4>
        <p style="font-size: 9pt; line-height: 1.5; margin-bottom: 0;">Defined deliverables mapped to structured timelines, perfect for launching MVPs.</p>
      </div>
      <div class="panel-card" style="border-top: 3px solid #2563EB;">
        <h4>Retainer SLAs</h4>
        <p style="font-size: 9pt; line-height: 1.5; margin-bottom: 0;">Committed response windows covering security monitoring and data backup management.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 17: Support & SLA Maintenance Retainers
  pageHeaderFooter = getHeaderFooterHtml(title, 17, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Post-Launch Reliability</h2>
    <p>Deploying software is only the first step. We offer support retainers to keep your systems stable and secure:</p>
    <div class="panel-card" style="margin-top: 6mm;">
      <h3>Committed Maintenance Scopes</h3>
      <p style="margin-bottom: 4mm;">Our support plans are built around active checkouts rather than idle standby:</p>
      <ul>
        <li><strong>Infrastructure Checks</strong>: Weekly checks of database index speeds and VPS health.</li>
        <li><strong>Backup Auditing</strong>: Verifying that scheduled cron backups run successfully and remain uncorrupted.</li>
        <li><strong>Framework Updates</strong>: Deploying dependency upgrades to keep application libraries secure.</li>
      </ul>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 18: Products in Development
  pageHeaderFooter = getHeaderFooterHtml(title, 18, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Internal SaaS Innovations</h2>
    <p>Alongside client projects, we invest in building our own software platforms to solve common operational challenges:</p>
    <div style="display: flex; flex-direction: column; gap: 5mm; margin-top: 6mm;">
      <div class="panel-card">
        <h4>FusionERP (Private Beta)</h4>
        <p style="margin: 0; font-size: 9.5pt;">A unified operational platform that connects payroll, CRM, and stock logs into one secure system without monthly user fees.</p>
      </div>
      <div class="panel-card">
        <h4>DropTaxi Dispatch (MVP in Progress)</h4>
        <p style="margin: 0; font-size: 9.5pt;">A fleet logistics manager that uses in-memory caching to optimize driver dispatching and route fare calculations.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 19: Case Studies (Operations CRM)
  pageHeaderFooter = getHeaderFooterHtml(title, 19, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Operations CRM & Fleet Dispatch</h2>
    <p>A review of our custom systems development:</p>
    <div class="grid-2" style="margin-top: 6mm;">
      <div class="panel-card">
        <h3>Case Study: Custom CRM</h3>
        <p style="font-size: 9pt; line-height: 1.4;"><strong>Problem:</strong> Managing leads across scattered spreadsheets caused communication delays.</p>
        <p style="font-size: 9pt; line-height: 1.4;"><strong>Solution:</strong> Built an integrated web CRM using React and database queries.</p>
        <p style="font-size: 9pt; line-height: 1.4; margin-bottom: 0;"><strong>Outcome:</strong> Centralized operations, secure logs, and faster client updates.</p>
      </div>
      <div class="panel-card">
        <h3>Case Study: Fleet Dispatch</h3>
        <p style="font-size: 9pt; line-height: 1.4;"><strong>Problem:</strong> Coordinates from mobile drivers caused server search lag during peak hours.</p>
        <p style="font-size: 9pt; line-height: 1.4;"><strong>Solution:</strong> Implemented memory-based coordinate caching for fast retrieval.</p>
        <p style="font-size: 9pt; line-height: 1.4; margin-bottom: 0;"><strong>Outcome:</strong> Responsive dispatch dashboard with zero query delay.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 20: Case Studies (Relational Architecture)
  pageHeaderFooter = getHeaderFooterHtml(title, 20, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Relational ERP & Dynamic Web Portals</h2>
    <p>Engineering custom data architectures to solve operational issues:</p>
    <div class="grid-2" style="margin-top: 6mm;">
      <div class="panel-card">
        <h3>Case Study: FusionERP Schema</h3>
        <p style="font-size: 9pt; line-height: 1.4;"><strong>Problem:</strong> Data duplication between POS tables, inventory updates, and HR lists.</p>
        <p style="font-size: 9pt; line-height: 1.4;"><strong>Solution:</strong> Designed a normalized relational model with clear foreign key boundaries.</p>
        <p style="font-size: 9pt; line-height: 1.4; margin-bottom: 0;"><strong>Outcome:</strong> Safe data syncing and role-based access to financial reports.</p>
      </div>
      <div class="panel-card">
        <h3>Case Study: Website Optimization</h3>
        <p style="font-size: 9pt; line-height: 1.4;"><strong>Problem:</strong> Heavy scripts and unoptimized assets caused slow site loading speeds.</p>
        <p style="font-size: 9pt; line-height: 1.4;"><strong>Solution:</strong> Built the portal using static pre-rendering and async script tags.</p>
        <p style="font-size: 9pt; line-height: 1.4; margin-bottom: 0;"><strong>Outcome:</strong> Accelerated page loads and clean search engine crawls.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 21: Human Trust (Photos & Scopes)
  pageHeaderFooter = getHeaderFooterHtml(title, 21, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Real People. Real Workspaces.</h2>
    <p style="margin-bottom: 8mm;">We believe that trust is built through transparent operations. We don't use stock photos of models in business suits.</p>
    <p>Our documents and website reference real developer workspaces—from whiteboard logic diagrams to founders working on codebases in our office in Chennai, Tamil Nadu. When you partner with us, you work with a real, local team committed to code quality.</p>
    <div style="display: flex; gap: 4mm; margin-top: 10mm; justify-content: center;">
      <div style="width: 45%; height: 35mm; border-radius: 3mm; overflow: hidden; border: 1px solid rgba(255,255,255,0.06);">
        <img src="d:/webfarm-technology/public/hero_tech_illustration.png" style="width:100%; height:100%; object-fit:cover;">
      </div>
      <div style="width: 45%; height: 35mm; border-radius: 3mm; overflow: hidden; border: 1px solid rgba(255,255,255,0.06);">
        <img src="d:/webfarm-technology/public/fusion_erp_mockup.png" style="width:100%; height:100%; object-fit:cover;">
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 22: Contact Information
  pageHeaderFooter = getHeaderFooterHtml(title, 22, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Let's Map Your Next System</h2>
    <p style="margin-bottom: 8mm;">Get in touch directly with our founders to discuss your software scoping requirements:</p>
    <div class="panel-card" style="margin-bottom: 6mm;">
      <h3>WebFarm Technology</h3>
      <table style="margin: 0; font-size: 10pt;">
        <tbody>
          <tr>
            <td style="width: 30%; border:none; padding: 2mm 0; font-weight: bold; color: #FFFFFF;">Website</td>
            <td style="border:none; padding: 2mm 0; color: #2563EB;">www.webfarmtech.com</td>
          </tr>
          <tr>
            <td style="border:none; padding: 2mm 0; font-weight: bold; color: #FFFFFF;">Intake Email</td>
            <td style="border:none; padding: 2mm 0; color: #2563EB;">hello@webfarmtech.com</td>
          </tr>
          <tr>
            <td style="border:none; padding: 2mm 0; font-weight: bold; color: #FFFFFF;">Support Desk</td>
            <td style="border:none; padding: 2mm 0; color: #2563EB;">support@webfarmtech.com</td>
          </tr>
          <tr>
            <td style="border:none; padding: 2mm 0; font-weight: bold; color: #FFFFFF;">Mobile Phone</td>
            <td style="border:none; padding: 2mm 0; color: #F1F5F9;">+91 8248566678</td>
          </tr>
          <tr>
            <td style="border:none; padding: 2mm 0; font-weight: bold; color: #FFFFFF;">Office Location</td>
            <td style="border:none; padding: 2mm 0; color: #F1F5F9;">Collectorate Colony, Aminjikarai, Chennai, Greater Chennai, Tamil Nadu 600029</td>
          </tr>
        </tbody>
      </table>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  const html = createHtmlDocument("Company Profile", content, false);
  fs.writeFileSync(path.join(destDir, "company-profile/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "company-profile/company-profile.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 2. CAPABILITY STATEMENT (1 Page)
// ────────────────────────────────────────────────────────
function buildCapabilityStatement() {
  const title = "Capability Statement";
  let content = `
  <div class="page" style="padding: 20mm 18mm 15mm 18mm; font-size: 9.5pt;">
    
    <!-- Top Brand Strip -->
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563EB; padding-bottom: 4mm; margin-bottom: 6mm;">
      <div>
        <h1 style="font-size: 26pt; margin: 0; background: none; -webkit-text-fill-color: initial; color: #FFFFFF;">CAPABILITY STATEMENT</h1>
        <p style="font-size: 11pt; color: #8B5CF6; font-weight: 700; margin: 2px 0 0 0; font-family: 'Manrope', sans-serif;">WEBFARM TECHNOLOGY</p>
      </div>
      <div style="text-align: right; font-size: 8.5pt; color: #94A3B8; font-weight: bold; line-height: 1.4;">
        <span>WWW.WEBFARMTECH.COM</span><br>
        <span>HELLO@WEBFARMTECH.COM</span><br>
        <span>+91 8248566678</span>
      </div>
    </div>
    
    <!-- Split Layout -->
    <div style="display: flex; gap: 6mm;">
      
      <!-- Left Column -->
      <div style="flex: 1.3;">
        <h3 style="color: #FFFFFF; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 1.5mm; font-size: 12pt;">Company Overview</h3>
        <p style="line-height: 1.5; font-size: 9.5pt; margin-bottom: 4mm;">WebFarm Technology is a focused, founder-led product engineering partner. We design and deploy custom software systems that automate business operations, eliminate manual bottlenecks, and secure data assets.</p>
        <p style="line-height: 1.5; font-size: 9.5pt; margin-bottom: 6mm;">Instead of treating software as an isolated asset, we engineer integrated digital ecosystems. Our solutions are designed to lower operating costs, eliminate manual errors, and scale securely.</p>
        
        <h3 style="color: #FFFFFF; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 1.5mm; font-size: 12pt;">Core Capabilities</h3>
        <div style="display: flex; flex-direction: column; gap: 3mm;">
          <div>
            <strong style="color: #2563EB; font-size: 9.5pt; display:block; margin-bottom: 0.5mm;">Custom Web Application Engineering</strong>
            <span style="color:#94A3B8; font-size: 9pt;">Performance-optimized web portals and dashboards built with TypeScript, React, and Next.js.</span>
          </div>
          <div>
            <strong style="color: #2563EB; font-size: 9.5pt; display:block; margin-bottom: 0.5mm;">Mobile Product Development</strong>
            <span style="color:#94A3B8; font-size: 9pt;">Responsive cross-platform applications for iOS and Android with background coordinate caching and offline synchronization.</span>
          </div>
          <div>
            <strong style="color: #2563EB; font-size: 9.5pt; display:block; margin-bottom: 0.5mm;">Enterprise ERP & CRM Architectures</strong>
            <span style="color:#94A3B8; font-size: 9pt;">Custom operations software normalizing relational databases and automating payroll, sales, and inventory workflows.</span>
          </div>
          <div>
            <strong style="color: #2563EB; font-size: 9.5pt; display:block; margin-bottom: 0.5mm;">AI & Workflow Automation</strong>
            <span style="color:#94A3B8; font-size: 9pt;">Smart chatbots, vector query integrations, and document analytics platforms.</span>
          </div>
        </div>
      </div>
      
      <!-- Right Column -->
      <div style="flex: 1; border-left: 1px solid rgba(255,255,255,0.05); padding-left: 6mm;">
        
        <h3 style="color: #FFFFFF; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 1.5mm; font-size: 12pt;">Key Differentiators</h3>
        <ul style="padding-left: 4.5mm; font-size: 9pt; margin-bottom: 5mm;">
          <li style="margin-bottom: 2mm;"><strong>Business-First Consulting</strong>: We align technical architecture directly with your commercial goals.</li>
          <li style="margin-bottom: 2mm;"><strong>Quality Verification</strong>: Every deployment is validated by automated regression suites and manual QA testing.</li>
          <li style="margin-bottom: 2mm;"><strong>Security by Design</strong>: Client-side encryption, parameterized database queries, and daily backups.</li>
          <li style="margin-bottom: 2mm;"><strong>Direct Collaboration</strong>: Access to staging links and direct founder reporting.</li>
        </ul>
        
        <h3 style="color: #FFFFFF; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 1.5mm; font-size: 12pt;">Technology Expertise</h3>
        <p style="font-size: 9pt; line-height: 1.4; color: #FFFFFF;">
          <strong>Frontend:</strong> React, Next.js, TypeScript, Tailwind<br>
          <strong>Backend:</strong> Node.js, Express.js, Python<br>
          <strong>Databases:</strong> MySQL, PostgreSQL, Redis, Mongo<br>
          <strong>DevOps:</strong> Docker, Nginx, AWS, VPS Hosting
        </p>

        <h3 style="color: #FFFFFF; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 1.5mm; font-size: 12pt; margin-top: 5mm;">Corporate Codes</h3>
        <p style="font-size: 9pt; line-height: 1.4; font-family: monospace; color: #94A3B8;">
          MSME Udyam: Registered Enterprise<br>
          Office: Chennai, TN, India<br>
          Serving: Startups, SMEs & Enterprise
        </p>
      </div>
      
    </div>
    
    <!-- Footer Strip -->
    <div style="position: absolute; bottom: 15mm; left: 18mm; right: 18mm; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 4mm; display: flex; justify-content: space-between; align-items: center; font-size: 8pt; color: #475569; font-weight: bold; text-transform: uppercase;">
      <div>WebFarm Technology · Core Capability Statement</div>
      <div>Confidential · 2026</div>
    </div>

  </div>`;

  const html = createHtmlDocument("Capability Statement", content, false);
  fs.writeFileSync(path.join(destDir, "capability-statement/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "capability-statement/capability-statement.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 3. CORPORATE PITCH DECK (13 Slides, Landscape)
// ────────────────────────────────────────────────────────
function buildPitchDeck() {
  const slides = [
    // Slide 1: Cover
    {
      isCover: true,
      title: "WebFarm Technology",
      subtitle: "Digital Transformation & Product Engineering Partner",
      tagline: "Supporting startups and businesses in India."
    },
    // Slide 2: Who We Are
    {
      title: "Who We Are",
      subtitle: "We design, deploy, and maintain custom systems that simplify operations.",
      bullets: [
        "01 / Custom Software | Scaled relational operating architectures.",
        "02 / Web Applications | Performance-optimized Next.js web systems.",
        "03 / Mobile Apps | Offline-ready iOS and Android mobile solutions.",
        "04 / Enterprise Systems | Dedicated platforms for inventory and billing."
      ]
    },
    // Slide 3: Why Digital Transformation Matters
    {
      title: "From Friction to Growth",
      subtitle: "Digital transformation connects everyday work to better business outcomes.",
      bullets: [
        "Manual Workflows | High data transcription errors and delays.",
        "System Silos | Disconnected database tables that lock inventory records.",
        "Automation | Microsecond triggers replacing manual office data entry.",
        "Visibility | Consolidated analytics dashboards for business leaders."
      ]
    },
    // Slide 4: The Problems We Solve
    {
      title: "The Problems We Solve",
      subtitle: "We resolve structural operational bottlenecks that slow down transactions.",
      bullets: [
        "Manual Entries | Redundant invoicing and inventory log updates.",
        "Slow Queries | Screen lag during peak transactional operations.",
        "Security Risks | Exposure of raw client records and unencrypted hashes.",
        "Siloed Data | Data inconsistency between separate office databases."
      ]
    },
    // Slide 5: Core Engineering Services
    {
      title: "Core Engineering Services",
      subtitle: "We select frameworks that ensure operational uptime and security.",
      bullets: [
        "Web Portals | Optimized customer portals and dashboards.",
        "Mobile Products | Offline data synchronization for field agents.",
        "Enterprise ERP | Modular billing, HR, and stock trackers.",
        "AI Chatbots | Intent parsing tools to handle administrative routing."
      ]
    },
    // Slide 6: Meet the Founders & Team
    {
      title: "Meet the Founders & Team",
      subtitle: "Direct developer communication with zero account-management layers.",
      bullets: [
        "Sulthanul Arief | Founder, CEO & CTO. Controls database schema design.",
        "Gulam Ghouse | Co-Founder. Coordinates client scoping and relations.",
        "Syed Sulthan | Product Engineer. Speeds up core frontend builds."
      ]
    },
    // Slide 7: Our Journey (Timeline)
    {
      title: "Our Journey & Milestones",
      subtitle: "A timeline of our development milestones and planned SaaS rollouts.",
      bullets: [
        "2025 Foundation | Launched WebFarm corporate portal and intake forms.",
        "Q3 2025 CRM Console | Completed custom relational lead-intake database.",
        "Q1 2026 FusionERP | Initiated HR and stock module modeling.",
        "Q3 2026 DropTaxi | Configured coordinate mapping prototypes."
      ]
    },
    // Slide 8: Why Startups Choose Us
    {
      title: "Why Startups Choose Us",
      subtitle: "We focus on long-term maintainability, transparent deliverables, and secure code.",
      bullets: [
        "Direct Access | Work directly with the engineers building your code.",
        "Rapid Prototyping | Figma wireframes and functional MVPs built quickly.",
        "Milestone Invoicing | Pricing mapped directly to visible project outcomes.",
        "Code Ownership | 100% transfer of code repository and IP to client."
      ]
    },
    // Slide 9: Our Product & Solutions Portfolio
    {
      title: "Our Product & Solutions Portfolio",
      subtitle: "Complementing custom client delivery with internal SaaS product research.",
      bullets: [
        "FusionERP | Resource planning linking POS, stock, and HR. (Beta).",
        "DropTaxi Dispatch | Fare calculation and coordinates tracking. (MVP).",
        "Client Solutions | Custom CRM dashboards, invoicing portals, and logs."
      ]
    },
    // Slide 10: Performance Statistics (Our Numbers)
    {
      title: "True Scoping Metrics",
      subtitle: "Concrete metrics representing our engineering output:",
      bullets: [
        "5+ Services Scoped | Documented milestones from discovery to hosting.",
        "10+ Tech Mastered | Standardized frameworks including Node, React, and SQL.",
        "50+ Architecture Docs | Detailed schemas and structural diagrams written.",
        "2 Products in R&D | FusionERP and DropTaxi dispatch systems."
      ]
    },
    // Slide 11: Modern Technology Ecosystem
    {
      title: "Modern Technology Ecosystem",
      subtitle: "We prioritize proven technology stacks for long-term scalability.",
      bullets: [
        "TypeScript & Next.js | Enforces strict type safety and fast rendering.",
        "Node.js & Python | Handles high API transactional loads.",
        "PostgreSQL & MySQL | Normalized relational databases in 3NF.",
        "Docker & VPS Host | Standardized deployment and secure server configurations."
      ]
    },
    // Slide 12: Corporate Vision Quote
    {
      title: "Corporate Vision",
      subtitle: "Our core engineering goal for every client system we build:",
      bullets: [
        "Engineering Value | Aligning technology with commercial operational goals.",
        "Security Focus | Protecting sensitive business and client records.",
        "Scalability | Building database structures prepared for high user growth."
      ]
    },
    // Slide 13: Contact & Next Steps
    {
      title: "Let's Map Your Next System",
      subtitle: "Schedule a scoping call with our founders to review your requirements.",
      bullets: [
        "Website | www.webfarmtech.com",
        "Emails | hello@webfarmtech.com / support@webfarmtech.com",
        "Mobile Phone | +91 8248566678",
        "Office Address | Collectorate Colony, Aminjikarai, Chennai, Greater Chennai, Tamil Nadu 600029"
      ]
    }
  ];

  let content = "";
  slides.forEach((s, idx) => {
    if (s.isCover) {
      content += `
      <div class="page-slide">
        <div class="cover-box" style="padding: 10mm 5mm;">
          <div class="cover-top">
            <div class="logo-monogram"></div>
            <div class="logo-text" style="-webkit-text-fill-color: initial; color: #FFFFFF; font-size: 11pt;">WEBFARM TECHNOLOGY</div>
          </div>
          <div class="cover-mid">
            <span style="font-size: 9pt; color:#64748B;">Corporate Presentation Deck</span>
            <h1 style="font-size: 32pt; margin-bottom: 2mm; background: none; -webkit-text-fill-color: initial; color: #FFFFFF;">${s.title}</h1>
            <p style="font-size: 14pt; color: #2563EB; font-weight: 700; margin-bottom: 0;">${s.subtitle}</p>
            <p style="font-size: 10.5pt; color: #94A3B8; margin-top: 2mm;">${s.tagline}</p>
          </div>
          <div class="cover-bottom" style="padding-top: 4mm; font-size: 8.5pt;">
            <div>WWW.WEBFARMTECH.COM</div>
            <div>Tamil Nadu, India</div>
            <div>Page 01 / 13</div>
          </div>
        </div>
      </div>`;
    } else {
      const bulletCols = s.bullets.length > 2 ? 2 : 1;
      let gridContent = "";
      
      s.bullets.forEach(bullet => {
        const parts = bullet.split(" | ");
        const titlePart = parts[0];
        const bodyPart = parts[1] || "";
        gridContent += `
        <div class="panel-card" style="padding: 4.5mm; border-left: 3px solid #2563EB;">
          <h4 style="margin-bottom: 1.5mm; font-size: 11pt; color: #FFFFFF;">${titlePart}</h4>
          <p style="margin: 0; font-size: 9.5pt; line-height: 1.4; color:#94A3B8;">${bodyPart}</p>
        </div>`;
      });

      content += `
      <div class="page-slide">
        <div class="header-slide">
          <div class="logo-text" style="font-size: 11pt;"><div class="logo-monogram" style="width:5mm; height:5mm; border-radius:1mm;"></div>WEBFARM</div>
          <div class="header-tag" style="font-size: 8pt;">${s.title}</div>
        </div>
        
        <div style="margin-top: 6mm;">
          <h2 style="font-size: 18pt; margin-bottom: 2.5mm; color: #FFFFFF;">${s.title}</h2>
          <p style="font-size: 11pt; color: #94A3B8; margin-bottom: 5mm; line-height: 1.4;">${s.subtitle}</p>
          
          <div class="${bulletCols === 2 ? 'grid-2' : 'grid-3'}" style="gap: 4mm;">
            ${gridContent}
          </div>
        </div>
        
        <div class="footer-slide">
          <div>WEBFARM TECHNOLOGY PRESENTATION</div>
          <div>Slide ${idx + 1} of ${slides.length}</div>
        </div>
      </div>`;
    }
  });

  const html = createHtmlDocument("Corporate Pitch Deck", content, true);
  fs.writeFileSync(path.join(destDir, "pitch-deck/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "pitch-deck/pitch-deck.pdf"), true);
}

// ────────────────────────────────────────────────────────
// 4. SERVICE CATALOGUE (3 Pages)
// ────────────────────────────────────────────────────────
function buildServiceCatalogue() {
  const title = "Service Catalogue";
  const totalPages = 3;
  let content = makeCoverHtml("Service Catalogue", "Engineering & Automation Services Portfolio");
  
  // Page 2: Core Engineering Services
  let pageHeaderFooter = getHeaderFooterHtml(title, 2, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Core Engineering Services</h2>
    <p style="margin-bottom: 6mm;">We develop custom systems designed to automate administrative tasks and secure business data:</p>
    
    <div style="display: flex; flex-direction: column; gap: 4mm;">
      <div class="panel-card" style="padding: 4.5mm;">
        <h4 style="color:#FFFFFF; font-size:11pt; margin-bottom: 1.5mm;">01 / Custom Web Applications</h4>
        <p style="margin:0; font-size:9pt;"><strong>Overview:</strong> Performance-optimized Next.js web systems.<br><strong>Benefits:</strong> Reduces customer response lag and automates intakes.<br><strong>Deliverables:</strong> Web dashboard, type-safe API, secure routing.<br><strong>Tech:</strong> React, Next.js, Node.js, TypeScript.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4 style="color:#FFFFFF; font-size:11pt; margin-bottom: 1.5mm;">02 / Mobile Applications</h4>
        <p style="margin:0; font-size:9pt;"><strong>Overview:</strong> Offline-ready native mobile solutions.<br><strong>Benefits:</strong> Enables remote field operations with secure local caching.<br><strong>Deliverables:</strong> Android/iOS app files, data synchronization scripts.<br><strong>Tech:</strong> React Native, SQLite, Secure Storage APIs.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4 style="color:#FFFFFF; font-size:11pt; margin-bottom: 1.5mm;">03 / Enterprise ERP & CRM Architectures</h4>
        <p style="margin:0; font-size:9pt;"><strong>Overview:</strong> Custom resource planning and operations software.<br><strong>Benefits:</strong> Centralizes payroll, invoices, and stock levels with zero user fees.<br><strong>Deliverables:</strong> Normal relational database schema, admin panels.<br><strong>Tech:</strong> MySQL, PostgreSQL, Python, Redis.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 3: Automation & Operations Support
  pageHeaderFooter = getHeaderFooterHtml(title, 3, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Process Automation & Infrastructure</h2>
    <p style="margin-bottom: 6mm;">Connecting databases and setting up secure deployment pipelines:</p>
    
    <div style="display: flex; flex-direction: column; gap: 4mm;">
      <div class="panel-card" style="padding: 4.5mm;">
        <h4 style="color:#FFFFFF; font-size:11pt; margin-bottom: 1.5mm;">04 / AI Automation & Document Processing</h4>
        <p style="margin:0; font-size:9pt;"><strong>Overview:</strong> Intelligent document extraction and ticket routing.<br><strong>Benefits:</strong> Speeds up routing of customer inquiries and invoice parsing.<br><strong>Deliverables:</strong> Prompt configurations, API connectors, secure local text indices.<br><strong>Tech:</strong> Python, GenAI models, vector caching.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4 style="color:#FFFFFF; font-size:11pt; margin-bottom: 1.5mm;">05 / Search Optimization (SEO) & Analytics</h4>
        <p style="margin:0; font-size:9pt;"><strong>Overview:</strong> Technical search engine configuration and analytics logs.<br><strong>Benefits:</strong> Improves organic search crawls and logs visitor parameters.<br><strong>Deliverables:</strong> sitemap.xml, Schema metadata tags, telemetry reports.<br><strong>Tech:</strong> JSON-LD, Search Console dashboards, custom page view databases.</p>
      </div>
      <div class="panel-card" style="padding: 4.5mm;">
        <h4 style="color:#FFFFFF; font-size:11pt; margin-bottom: 1.5mm;">06 / Cloud DevOps & Support Maintainers</h4>
        <p style="margin:0; font-size:9pt;"><strong>Overview:</strong> Secure cloud server setup and post-launch maintenance.<br><strong>Benefits:</strong> Ensures application stability and schedules daily database backups.<br><strong>Deliverables:</strong> Docker files, Nginx reverse-proxy logs, maintenance SLAs.<br><strong>Tech:</strong> Docker, Nginx, AWS, DigitalOcean, bash cron.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  const html = createHtmlDocument("Service Catalogue", content, false);
  fs.writeFileSync(path.join(destDir, "service-catalogue/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "service-catalogue/service-catalogue.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 5. PORTFOLIO PDF (3 Pages)
// ────────────────────────────────────────────────────────
function buildPortfolio() {
  const title = "Corporate Portfolio";
  const totalPages = 3;
  let content = makeCoverHtml("Systems Portfolio", "Case Studies of Deployed Operations Software");

  // Page 2: Custom CRM & Fleet Dispatch
  let pageHeaderFooter = getHeaderFooterHtml(title, 2, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Operational Systems Case Studies</h2>
    <p style="margin-bottom: 6mm;">Real technical problems resolved for our pilot clients and in-house architectures:</p>
    
    <div style="display: flex; flex-direction: column; gap: 5mm;">
      <div class="panel-card" style="border-left: 3px solid #2563EB;">
        <h4 style="color: #FFFFFF;">01 / Custom Lead Management CRM</h4>
        <p style="font-size: 9pt; line-height: 1.5; margin: 0;">
          <strong>Challenge:</strong> Disorganized customer briefs scattered across email lists and duplicate sheets.<br>
          <strong>Solution:</strong> Constructed a central relational CRM dashboard using TypeScript and React.<br>
          <strong>Outcome:</strong> 100% of leads consolidated into a secure database with visible pipeline tracking.
        </p>
      </div>
      <div class="panel-card" style="border-left: 3px solid #2563EB;">
        <h4 style="color: #FFFFFF;">02 / DropTaxi Coordinate Cache</h4>
        <p style="font-size: 9pt; line-height: 1.5; margin: 0;">
          <strong>Challenge:</strong> Slow database queries due to high volume driver location logging during peak hours.<br>
          <strong>Solution:</strong> Deployed in-memory caching to store coordinate updates temporarily before batch writes.<br>
          <strong>Outcome:</strong> Reduced driver tracking query lag to milliseconds, ensuring responsive dispatch dashboards.
        </p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 3: Enterprise ERP Schema & Web Speed
  pageHeaderFooter = getHeaderFooterHtml(title, 3, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Data Modeling & Web Performance</h2>
    <p style="margin-bottom: 6mm;">Ensuring data integrity and maximizing search engine index crawl speeds:</p>
    
    <div style="display: flex; flex-direction: column; gap: 5mm;">
      <div class="panel-card" style="border-left: 3px solid #8B5CF6;">
        <h4 style="color: #FFFFFF;">03 / FusionERP Normalized Operations Schema</h4>
        <p style="font-size: 9pt; line-height: 1.5; margin: 0;">
          <strong>Challenge:</strong> Record inconsistency between employee payroll logs, invoicing registers, and stock counts.<br>
          <strong>Solution:</strong> Structured data tables in 3rd Normal Form (3NF) with strict foreign key constraints.<br>
          <strong>Outcome:</strong> Prevents database duplicate entries, ensuring transaction logs match inventories instantly.
        </p>
      </div>
      <div class="panel-card" style="border-left: 3px solid #8B5CF6;">
        <h4 style="color: #FFFFFF;">04 / WebFarm Corporate Web Portal Speed</h4>
        <p style="font-size: 9pt; line-height: 1.5; margin: 0;">
          <strong>Challenge:</strong> High page bounce rates caused by render-blocking tracking scripts and font requests.<br>
          <strong>Solution:</strong> Rebuilt using pre-rendered HTML paths, lazy-loaded analytic tags, and async font loaders.<br>
          <strong>Outcome:</strong> Fast page render speeds with clean sitemaps generated automatically for Google crawls.
        </p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  const html = createHtmlDocument("Corporate Portfolio", content, false);
  fs.writeFileSync(path.join(destDir, "portfolio/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "portfolio/portfolio.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 6. SALES PROPOSAL TEMPLATE (5 Pages)
// ────────────────────────────────────────────────────────
function buildSalesProposal() {
  const title = "Sales Proposal";
  const totalPages = 5;
  let content = makeCoverHtml("Custom Systems Proposal", "Client-Specific Technology Integration Roadmap");

  // Page 2: Executive Summary & Overview
  let pageHeaderFooter = getHeaderFooterHtml(title, 2, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Executive Summary</h2>
    <p>This proposal outlines the digital transformation and product engineering roadmap to automate your operations, centralize databases, and increase transaction speeds.</p>
    <h3>Our Technical Commitment</h3>
    <p>WebFarm Technology designs and builds custom software systems that simplify operations. We focus on normalized relational schemas, secure APIs, and responsive interfaces to ensure long-term stability.</p>
    <div class="panel-card" style="margin-top: 6mm;">
      <h4>Positioning as Builders</h4>
      <p style="margin:0; font-size: 9.5pt;">We operate as a founder-led engineering studio. This means you work directly with the developers writing your code, ensuring technical requirements are executed accurately.</p>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 3: Scope of Work & Deliverables
  pageHeaderFooter = getHeaderFooterHtml(title, 3, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Scope of Work & Deliverables</h2>
    <p style="margin-bottom: 6mm;">We split the systems build into structured deliverables to ensure full transparency:</p>
    <table style="margin-top: 4mm;">
      <thead>
        <tr>
          <th style="width: 25%;">Phase</th>
          <th>Deliverable Details</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Discovery</strong></td>
          <td>Map out data relationships, model database tables, and scope user paths.</td>
        </tr>
        <tr>
          <td><strong>UI Prototype</strong></td>
          <td>Create interactive Figma mockups to validate layouts before writing code.</td>
        </tr>
        <tr>
          <td><strong>Engineering</strong></td>
          <td>Write modular frontend components, build secure backend APIs, and connect databases.</td>
        </tr>
        <tr>
          <td><strong>QA Testing</strong></td>
          <td>Run automated test suites and perform manual regression checkouts.</td>
        </tr>
        <tr>
          <td><strong>Launch</strong></td>
          <td>Deploy to secure cloud VPS host servers with active SSL setup.</td>
        </tr>
      </tbody>
    </table>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 4: Investment & Milestones
  pageHeaderFooter = getHeaderFooterHtml(title, 4, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Investment & Billing Milestones</h2>
    <p>Our invoicing schedule is mapped directly to verified project milestones, ensuring transparent progress:</p>
    <table style="margin-top: 6mm;">
      <thead>
        <tr>
          <th style="width: 15%;">Milestone</th>
          <th style="width: 50%;">Deliverable Scopes</th>
          <th style="width: 15%; text-align: center;">Payment %</th>
          <th style="width: 20%; text-align: right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>01</strong></td>
          <td>Workflow Scoping & Approved Figma Mockups</td>
          <td style="text-align: center;">30%</td>
          <td style="text-align: right;">[Amount]</td>
        </tr>
        <tr>
          <td><strong>02</strong></td>
          <td>Frontend UI Panels & Relational Data Tables</td>
          <td style="text-align: center;">40%</td>
          <td style="text-align: right;">[Amount]</td>
        </tr>
        <tr>
          <td><strong>03</strong></td>
          <td>Backend API Integrations & Core Testing</td>
          <td style="text-align: center;">20%</td>
          <td style="text-align: right;">[Amount]</td>
        </tr>
        <tr>
          <td><strong>04</strong></td>
          <td>VPS Server Launch, SSL, & Repository Handoff</td>
          <td style="text-align: center;">10%</td>
          <td style="text-align: right;">[Amount]</td>
        </tr>
      </tbody>
    </table>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 5: Terms & Acceptance
  pageHeaderFooter = getHeaderFooterHtml(title, 5, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Terms of Engagement</h2>
    <p><strong>IP Ownership:</strong> Upon final milestone payment receipt, full IP and code repository ownership are transferred to the client.</p>
    <p><strong>Validity:</strong> This proposal remains valid for 30 days from the date of issue.</p>
    <p><strong>Support:</strong> We include 90 days of critical bug support post-deployment.</p>
    
    <h3 style="margin-top: 8mm; color: #FFFFFF;">Acceptance Sign-Off</h3>
    <p style="margin-bottom: 10mm;">By signing below, the parties agree to the scope, milestones, and terms detailed in this proposal.</p>
    
    <div class="grid-2" style="margin-top: 6mm;">
      <div style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 4mm;">
        <span style="font-size: 8pt; color: #64748B; text-transform: uppercase; font-weight: bold;">Authorized Client Representative</span>
        <br><br>
        <span style="font-size: 9.5pt; color: #FFFFFF;">Name / Signature: __________________</span>
        <br><br>
        <span style="font-size: 9.5pt; color: #FFFFFF;">Date: _______________</span>
      </div>
      <div style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 4mm;">
        <span style="font-size: 8pt; color: #64748B; text-transform: uppercase; font-weight: bold;">For WebFarm Technology</span>
        <br><br>
        <span style="font-size: 9.5pt; color: #FFFFFF;">Name / Signature: __________________</span>
        <br><br>
        <span style="font-size: 9.5pt; color: #FFFFFF;">Date: _______________</span>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  const html = createHtmlDocument("Sales Proposal", content, false);
  fs.writeFileSync(path.join(destDir, "sales-proposal/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "sales-proposal/sales-proposal.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 7. STATEMENT OF WORK (SOW) (3 Pages)
// ────────────────────────────────────────────────────────
function buildSow() {
  const title = "Statement of Work";
  const totalPages = 3;
  let content = makeCoverHtml("Statement of Work (SOW)", "Technical Specifications & Sprint Milestones");

  // Page 2: Detailed Scope & Tasks
  let pageHeaderFooter = getHeaderFooterHtml(title, 2, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Detailed Scope of Work</h2>
    <p>This Statement of Work (SOW) defines the specific tasks and technical requirements for the custom systems build:</p>
    
    <div style="display: flex; flex-direction: column; gap: 5mm; margin-top: 6mm;">
      <div class="panel-card" style="padding: 5mm;">
        <h4>Task 01: Relational Schema Modeling</h4>
        <p style="margin: 0; font-size: 9.5pt;">Normalize data structures to 3NF, creating user, payroll, and stock tables. Build migration scripts and verify foreign key constraints.</p>
      </div>
      <div class="panel-card" style="padding: 5mm;">
        <h4>Task 02: API Integration wrappers</h4>
        <p style="margin: 0; font-size: 9.5pt;">Write secure backend API endpoints, sanitize input fields, and set up role-based access checks on routes.</p>
      </div>
      <div class="panel-card" style="padding: 5mm;">
        <h4>Task 03: Frontend Dashboard Construction</h4>
        <p style="margin: 0; font-size: 9.5pt;">Build responsive client-side layout grids in React/Next.js, connecting state hooks to the APIs to update records instantly.</p>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 3: Milestones & Out of Scope
  pageHeaderFooter = getHeaderFooterHtml(title, 3, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Sprint Milestones & Scope Bounds</h2>
    
    <h3>Project Sprints</h3>
    <ul>
      <li><strong>Sprint 1 (Weeks 1-2):</strong> Approved Figma wireframes and relational database schema configuration.</li>
      <li><strong>Sprint 2 (Weeks 3-5):</strong> Frontend dashboard construction and API integration.</li>
      <li><strong>Sprint 3 (Weeks 6-8):</strong> Integration testing, automated linter sweeps, and cloud VPS staging setup.</li>
    </ul>

    <div class="panel-card" style="margin-top: 6mm; border-left: 3px solid #8B5CF6;">
      <h4 style="color:#8B5CF6;">Explicitly Out of Scope</h4>
      <p style="margin: 0; font-size: 9.5pt;">This SOW covers only the modules and tables listed in the scoping brief. Custom integrations with external legacy software not listed, or data cleanup of unformatted spreadsheets, are out of scope and require a separate change request.</p>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  const html = createHtmlDocument("Statement of Work", content, false);
  fs.writeFileSync(path.join(destDir, "sow/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "sow/sow.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 8. QUOTATION TEMPLATE (1 Page)
// ────────────────────────────────────────────────────────
function buildQuotation() {
  const title = "Corporate Quotation";
  let content = `
  <div class="page" style="padding: 25mm 20mm 20mm 20mm; font-size: 9.5pt;">
    
    <!-- Top Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563EB; padding-bottom: 4mm; margin-bottom: 8mm;">
      <div>
        <h1 style="font-size: 24pt; margin: 0; background: none; -webkit-text-fill-color: initial; color: #FFFFFF;">OFFICIAL QUOTATION</h1>
        <p style="font-size: 9.5pt; color: #8B5CF6; font-weight: 700; margin: 2px 0 0 0; font-family: 'Manrope', sans-serif;">WEBFARM TECHNOLOGY</p>
      </div>
      <div style="text-align: right; font-size: 8.5pt; color: #94A3B8; font-weight: bold; line-height: 1.4;">
        <span>QUOTE NO: WF-2026-Q084</span><br>
        <span>DATE: July 03, 2026</span><br>
        <span>VALIDITY: 30 Days</span>
      </div>
    </div>
    
    <!-- Bill Details Grid -->
    <div class="bill-header">
      <div class="bill-col">
        <div class="bill-label">From: Company Details</div>
        <strong style="color: #FFFFFF;">WebFarm Technology</strong><br>
        <span>Collectorate Colony, Aminjikarai</span><br>
        <span>Chennai, Greater Chennai, Tamil Nadu 600029</span><br>
        <span>Email: hello@webfarmtech.com</span>
      </div>
      <div class="bill-col">
        <div class="bill-label">Prepared For: Client Details</div>
        <strong style="color: #FFFFFF;">[Client Company Name]</strong><br>
        <span>[Client Representative]</span><br>
        <span>[Client Office Address]</span><br>
        <span>Email: [Client Contact Email]</span>
      </div>
    </div>
    
    <!-- Pricing Table -->
    <h3 style="color:#FFFFFF; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 2mm; margin-bottom: 4mm;">Services Scope & Quotation Details</h3>
    <table>
      <thead>
        <tr>
          <th style="width: 55%;">Description of Service Module</th>
          <th style="width: 15%; text-align: center;">Qty</th>
          <th style="width: 30%; text-align: right;">Milestone Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Module 01: Relational Schema Design & Figma Prototypes</strong><br><span style="font-size:8pt; color:#64748B;">Discovery scoping, database table modeling, UI mockups</span></td>
          <td style="text-align: center;">1</td>
          <td style="text-align: right; color:#FFFFFF;">[Milestone 1 Price]</td>
        </tr>
        <tr>
          <td><strong>Module 02: Core Frontend Portal Development</strong><br><span style="font-size:8pt; color:#64748B;">Responsive dashboard grids, state hooks, input validation</span></td>
          <td style="text-align: center;">1</td>
          <td style="text-align: right; color:#FFFFFF;">[Milestone 2 Price]</td>
        </tr>
        <tr>
          <td><strong>Module 03: Backend API Integration & Relational Tables</strong><br><span style="font-size:8pt; color:#64748B;">REST endpoints, secure password hashing, query optimization</span></td>
          <td style="text-align: center;">1</td>
          <td style="text-align: right; color:#FFFFFF;">[Milestone 3 Price]</td>
        </tr>
      </tbody>
    </table>
    
    <!-- Totals Area -->
    <div class="bill-total-card">
      <div style="font-size: 8.5pt; color: #64748B;">Taxes and infrastructure hosting configurations are invoiced separately.</div>
      <div style="text-align: right; font-weight: 700;">
        <span style="font-size: 9.5pt; color:#94A3B8; text-transform: uppercase;">Total Estimate:</span><br>
        <span style="font-size: 16pt; color: #2563EB; font-family: 'Manrope', sans-serif;">[Total Amount]</span>
      </div>
    </div>
    
    <!-- Signatures -->
    <div style="margin-top: 10mm; display: flex; justify-content: space-between;">
      <div style="width: 45%; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 3mm;">
        <span style="font-size: 8pt; color:#64748B; font-weight:bold;">For WebFarm Technology</span>
        <br><br>
        <span style="font-size: 9pt; color:#FFFFFF;">Authorized Signatory</span>
      </div>
      <div style="width: 45%; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 3mm; text-align: right;">
        <span style="font-size: 8pt; color:#64748B; font-weight:bold;">Client Acceptance</span>
        <br><br>
        <span style="font-size: 9pt; color:#FFFFFF;">Signature: __________________</span>
      </div>
    </div>
    
    <!-- Footer Strip -->
    <div style="position: absolute; bottom: 15mm; left: 20mm; right: 20mm; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 4mm; display: flex; justify-content: space-between; align-items: center; font-size: 8pt; color: #475569; font-weight: bold; text-transform: uppercase;">
      <div>WebFarm Technology · Quotation Template</div>
      <div>Page 1 of 1</div>
    </div>
    
  </div>`;

  const html = createHtmlDocument("Quotation Template", content, false);
  fs.writeFileSync(path.join(destDir, "quotation/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "quotation/quotation.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 9. INVOICE TEMPLATE (1 Page)
// ────────────────────────────────────────────────────────
function buildInvoice() {
  const title = "Corporate Invoice";
  let content = `
  <div class="page" style="padding: 25mm 20mm 20mm 20mm; font-size: 9.5pt;">
    
    <!-- Top Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563EB; padding-bottom: 4mm; margin-bottom: 8mm;">
      <div>
        <h1 style="font-size: 24pt; margin: 0; background: none; -webkit-text-fill-color: initial; color: #FFFFFF;">TAX INVOICE</h1>
        <p style="font-size: 9.5pt; color: #8B5CF6; font-weight: 700; margin: 2px 0 0 0; font-family: 'Manrope', sans-serif;">WEBFARM TECHNOLOGY</p>
      </div>
      <div style="text-align: right; font-size: 8.5pt; color: #94A3B8; font-weight: bold; line-height: 1.4;">
        <span>INVOICE NO: WF-2026-INV098</span><br>
        <span>DATE: July 03, 2026</span><br>
        <span>DUE DATE: Net 15 (July 18, 2026)</span>
      </div>
    </div>
    
    <!-- Bill Details Grid -->
    <div class="bill-header">
      <div class="bill-col">
        <div class="bill-label">Billed By: Provider</div>
        <strong style="color: #FFFFFF;">WebFarm Technology</strong><br>
        <span>Collectorate Colony, Aminjikarai</span><br>
        <span>Chennai, Greater Chennai, Tamil Nadu 600029</span><br>
        <span>GSTIN: [GSTIN Placeholder]</span>
      </div>
      <div class="bill-col">
        <div class="bill-label">Billed To: Client</div>
        <strong style="color: #FFFFFF;">[Client Company Name]</strong><br>
        <span>[Client Representative]</span><br>
        <span>[Client Office Address]</span><br>
        <span>GSTIN: [Client GSTIN]</span>
      </div>
    </div>
    
    <!-- Invoice Items Table -->
    <h3 style="color:#FFFFFF; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 2mm; margin-bottom: 4mm;">Services & Charges</h3>
    <table>
      <thead>
        <tr>
          <th style="width: 55%;">Description of Deliverable Completed</th>
          <th style="width: 15%; text-align: center;">Qty</th>
          <th style="width: 30%; text-align: right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Module 01: Relational Schema Sign-off & Figma Wireframes</strong><br><span style="font-size:8pt; color:#64748B;">Discovery scoping phase complete, wireframes approved.</span></td>
          <td style="text-align: center;">1</td>
          <td style="text-align: right; color:#FFFFFF;">[Milestone 1 Price]</td>
        </tr>
      </tbody>
    </table>
    
    <!-- Totals Area -->
    <div class="bill-total-card">
      <div>
        <strong style="color: #FFFFFF; font-size:9pt; display:block; margin-bottom:1mm;">Payment Details:</strong>
        <span style="font-size:8pt; color:#64748B; display:block;">Bank: [Bank Name]</span>
        <span style="font-size:8pt; color:#64748B; display:block;">Account No: [Account Number]</span>
        <span style="font-size:8pt; color:#64748B; display:block;">IFSC Code: [IFSC Code]</span>
      </div>
      <div style="text-align: right; font-weight: 700;">
        <span style="font-size: 9.5pt; color:#94A3B8; text-transform: uppercase;">Amount Due:</span><br>
        <span style="font-size: 16pt; color: #2563EB; font-family: 'Manrope', sans-serif;">[Total Amount]</span>
      </div>
    </div>
    
    <!-- Thank You -->
    <div style="margin-top: 12mm; text-align: center; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 5mm;">
      <p style="margin: 0; font-size: 9pt; color: #64748B; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">Thank you for partnering with WebFarm Technology.</p>
    </div>
    
    <!-- Footer Strip -->
    <div style="position: absolute; bottom: 15mm; left: 20mm; right: 20mm; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 4mm; display: flex; justify-content: space-between; align-items: center; font-size: 8pt; color: #475569; font-weight: bold; text-transform: uppercase;">
      <div>WebFarm Technology · Invoice Template</div>
      <div>Page 1 of 1</div>
    </div>
    
  </div>`;

  const html = createHtmlDocument("Invoice Template", content, false);
  fs.writeFileSync(path.join(destDir, "invoice/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "invoice/invoice.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 10. CONTRACT / AGREEMENT (3 Pages)
// ────────────────────────────────────────────────────────
function buildContract() {
  const title = "Contract Agreement";
  const totalPages = 3;
  let content = makeCoverHtml("Master Services Agreement", "Standard Corporate Software Engineering Terms");

  // Page 2: Scope, Payments & IP
  let pageHeaderFooter = getHeaderFooterHtml(title, 2, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Master Services Agreement</h2>
    <p>This Master Services Agreement ("Agreement") defines the legal boundaries and expectations for software engineering and consulting services delivered by WebFarm Technology.</p>
    
    <h3>1. Scope & Deliverables</h3>
    <p style="font-size:9.5pt; line-height: 1.5;">All services will be performed in accordance with individual Statements of Work (SOW) approved by both parties. Each SOW will detail the scope, milestones, and deliverables for that specific project phase.</p>
    
    <h3>2. Payments & Invoicing</h3>
    <p style="font-size:9.5pt; line-height: 1.5;">Invoices are generated upon milestone completion as verified by functional testing on staging environments. The client agrees to settle invoices net 15 days from the date of issue.</p>
    
    <h3>3. Intellectual Property (IP)</h3>
    <p style="font-size:9.5pt; line-height: 1.5;">Upon full and final payment of all completed milestones listed in the project scoping document, WebFarm Technology transfers 100% of the code repository, custom database schemas, and proprietary IP to the client. WebFarm reserves the right to retain modular helper scripts or libraries developed prior to this engagement.</p>
    ${pageHeaderFooter.footer}
  </div>`;

  // Page 3: Confidentiality, Warranty & Sign-off
  pageHeaderFooter = getHeaderFooterHtml(title, 3, totalPages);
  content += `
  <div class="page">
    ${pageHeaderFooter.header}
    <h2>Legal Framework & Signatures</h2>
    
    <h3>4. Confidentiality</h3>
    <p style="font-size:9.5pt; line-height: 1.5;">Both parties agree to protect and keep secret all proprietary data, passwords, system architectures, and client records accessed during this collaboration, during and after the contract lifecycle.</p>
    
    <h3>5. Warranty & Liability</h3>
    <p style="font-size:9.5pt; line-height: 1.5;">WebFarm Technology warrants that all custom deliverables will perform substantially as defined in the approved SOW for a period of 90 days post-launch. Limitation of liability is capped at the total amount paid by the client for that specific SOW phase.</p>
    
    <h3 style="margin-top: 6mm; color: #FFFFFF;">Execution of Agreement</h3>
    <div class="grid-2" style="margin-top: 6mm;">
      <div style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 3mm;">
        <span style="font-size: 8pt; color: #64748B; text-transform: uppercase; font-weight: bold;">For Client Company</span>
        <br><br>
        <span style="font-size: 9pt; color: #FFFFFF;">Authorized Signature: ________________</span>
        <br><br>
        <span style="font-size: 9pt; color: #FFFFFF;">Date: _______________</span>
      </div>
      <div style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 3mm;">
        <span style="font-size: 8pt; color: #64748B; text-transform: uppercase; font-weight: bold;">For WebFarm Technology</span>
        <br><br>
        <span style="font-size: 9pt; color: #FFFFFF;">Authorized Signature: ________________</span>
        <br><br>
        <span style="font-size: 9pt; color: #FFFFFF;">Date: _______________</span>
      </div>
    </div>
    ${pageHeaderFooter.footer}
  </div>`;

  const html = createHtmlDocument("Contract Agreement", content, false);
  fs.writeFileSync(path.join(destDir, "contract/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "contract/contract.pdf"), false);
}

// ────────────────────────────────────────────────────────
// 11. CLIENT ONBOARDING FORM (1 Page)
// ────────────────────────────────────────────────────────
function buildOnboardingForm() {
  const title = "Client Onboarding Form";
  let content = `
  <div class="page" style="padding: 25mm 20mm 20mm 20mm; font-size: 9.5pt;">
    
    <!-- Top Header -->
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563EB; padding-bottom: 4mm; margin-bottom: 6mm;">
      <div>
        <h1 style="font-size: 22pt; margin: 0; background: none; -webkit-text-fill-color: initial; color: #FFFFFF;">CLIENT INTAKE & ONBOARDING</h1>
        <p style="font-size: 9.5pt; color: #8B5CF6; font-weight: 700; margin: 2px 0 0 0; font-family: 'Manrope', sans-serif;">WEBFARM TECHNOLOGY</p>
      </div>
      <div style="text-align: right; font-size: 8.5pt; color: #64748B; font-weight: bold; line-height: 1.4;">
        <span>FORM REF: WF-2026-OBD</span><br>
        <span>SYSTEM INTAKE FILE</span>
      </div>
    </div>
    
    <p style="margin-bottom: 6mm;">Please complete the details below to initialize our systems scoping and database modeling phase:</p>
    
    <!-- Form Inputs Block -->
    <div class="form-row">
      <div class="form-col">
        <div class="form-label">01 / Company Legal Name</div>
        <div class="form-input-placeholder">e.g. WebFarm Solutions Ltd.</div>
      </div>
      <div class="form-col">
        <div class="form-label">02 / Primary Contact Person</div>
        <div class="form-input-placeholder">e.g. Sulthanul Arief (arief@webfarmtech.com)</div>
      </div>
    </div>
    
    <div class="form-row">
      <div class="form-col">
        <div class="form-label">03 / Target System Scopes (Check all that apply)</div>
        <div style="background-color: #0f172a; border: 1px solid rgba(255,255,255,0.05); border-radius: 3mm; padding: 3mm; font-size: 8.5pt; color: #94A3B8;">
          <div style="margin-bottom: 2.5mm;"><span class="checkbox-placeholder"></span> Custom Web Portal / Next.js Dashboard</div>
          <div style="margin-bottom: 2.5mm;"><span class="checkbox-placeholder"></span> Mobile Application (Android/iOS offline sync)</div>
          <div style="margin-bottom: 2.5mm;"><span class="checkbox-placeholder"></span> Enterprise ERP / Billing / Invoicing Module</div>
          <div><span class="checkbox-placeholder"></span> AI Chatbot / Smart Document Routing Pipeline</div>
        </div>
      </div>
    </div>
    
    <div class="form-row">
      <div class="form-col">
        <div class="form-label">04 / Core Business Objectives & Bottlenecks</div>
        <div class="form-textarea-placeholder">Describe the manual workflows or disconnected spreadsheets you wish to automate...</div>
      </div>
    </div>
    
    <div class="form-row" style="margin-bottom: 2mm;">
      <div class="form-col">
        <div class="form-label">05 / Targeted Budget Range</div>
        <div class="form-input-placeholder">e.g. Fixed-Milestone Budget</div>
      </div>
      <div class="form-col">
        <div class="form-label">06 / Target Launch Timeline</div>
        <div class="form-input-placeholder">e.g. 6 to 8 Weeks</div>
      </div>
    </div>
    
    <!-- Footer Note -->
    <div style="margin-top: 8mm; background: rgba(37, 99, 235, 0.05); border: 1px dashed rgba(37, 99, 235, 0.2); border-radius: 4mm; padding: 4.5mm; text-align: center;">
      <p style="margin: 0; font-size: 8.5pt; color: #2563EB; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em;">Submit the completed brief to hello@webfarmtech.com to begin database modeling.</p>
    </div>
    
    <!-- Footer Strip -->
    <div style="position: absolute; bottom: 15mm; left: 20mm; right: 20mm; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 4mm; display: flex; justify-content: space-between; align-items: center; font-size: 8pt; color: #475569; font-weight: bold; text-transform: uppercase;">
      <div>WebFarm Technology · Intake Form</div>
      <div>Page 1 of 1</div>
    </div>
    
  </div>`;

  const html = createHtmlDocument("Client Onboarding Form", content, false);
  fs.writeFileSync(path.join(destDir, "onboarding-form/index.html"), html);
  compileHtmlToPdf(html, path.join(destDir, "onboarding-form/onboarding-form.pdf"), false);
}

// ────────────────────────────────────────────────────────
// MAIN EXECUTION HUB
// ────────────────────────────────────────────────────────
async function main() {
  console.log("🚀 Initializing WebFarm Corporate Redesign Asset Builder...");
  
  console.log("📂 Step 1: Building Company Profile...");
  buildCompanyProfile();
  
  console.log("📂 Step 2: Building Capability Statement...");
  buildCapabilityStatement();
  
  console.log("📂 Step 3: Building Presentation Pitch Deck...");
  buildPitchDeck();
  
  console.log("📂 Step 4: Building Service Catalogue...");
  buildServiceCatalogue();
  
  console.log("📂 Step 5: Building Systems Portfolio...");
  buildPortfolio();
  
  console.log("📂 Step 6: Building Sales Proposal...");
  buildSalesProposal();
  
  console.log("📂 Step 7: Building Statement of Work (SOW)...");
  buildSow();
  
  console.log("📂 Step 8: Building Quotation Template...");
  buildQuotation();
  
  console.log("📂 Step 9: Building Invoice Template...");
  buildInvoice();
  
  console.log("📂 Step 10: Building Master Services Agreement...");
  buildContract();
  
  console.log("📂 Step 11: Building Client Onboarding Form...");
  buildOnboardingForm();
  
  console.log("\n✨ Redesign complete! All HTML source codes and premium PDFs generated successfully under webfarm-standard/!");
}

main().catch(console.error);
