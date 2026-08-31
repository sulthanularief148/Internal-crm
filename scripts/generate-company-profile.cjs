const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const destDir = path.join(root, "webfarm-standard", "company-profile");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

// Ensure target directory exists
if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

// Absolute paths to local images for headless Edge rendering
const logoWhitePath = path.join(root, "public", "logo-white.svg").replace(/\\/g, "/");
const logoDarkPath = path.join(root, "public", "logo.svg").replace(/\\/g, "/");
const iconPath = path.join(root, "public", "icon.svg").replace(/\\/g, "/");
const founderPath = path.join(root, "public", "sulthanul-arief.jpg").replace(/\\/g, "/");
const cofounderPath = path.join(root, "public", "gulam_ghouse.png").replace(/\\/g, "/");
const engineerPath = path.join(root, "public", "syed-sultan.jpg").replace(/\\/g, "/");
const erpMockupPath = path.join(root, "public", "fusion_erp_mockup.png").replace(/\\/g, "/");
const taxiMockupPath = path.join(root, "public", "droptaxi_dispatch_mockup.png").replace(/\\/g, "/");

// Premium Consulting Design System (White Background for content pages, Slate text, Electric Blue elements)
const css = `
  @page {
    size: A4 portrait;
    margin: 0;
  }
  body {
    font-family: 'Inter', sans-serif;
    color: #334155; /* Slate 700 for high body readability */
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    background-color: #F8FAFC;
  }
  
  /* Cover Page (Dark Theme) */
  .page-cover {
    width: 210mm;
    height: 297mm;
    page-break-after: always;
    position: relative;
    box-sizing: border-box;
    padding: 40mm 25mm 25mm 25mm;
    background: radial-gradient(circle at top right, rgba(37,99,235,0.1), transparent 60%), 
                radial-gradient(circle at bottom left, rgba(139,92,246,0.06), transparent 60%),
                #050816;
    color: #FFFFFF;
    overflow: hidden;
  }
  
  /* Content Pages (Light Theme) */
  .page-content {
    width: 210mm;
    height: 297mm;
    page-break-after: always;
    position: relative;
    box-sizing: border-box;
    padding: 35mm 22mm 25mm 22mm;
    background-color: #FFFFFF;
    border: 1px solid rgba(15,23,42,0.03);
    overflow: hidden;
  }
  
  /* Headers & Footers */
  .header {
    position: absolute;
    top: 15mm;
    left: 22mm;
    right: 22mm;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.5px solid rgba(15,23,42,0.06);
    padding-bottom: 4mm;
  }
  .header-logo-container {
    display: flex;
    align-items: center;
    gap: 3mm;
  }
  .header-logo-img {
    height: 6mm;
    object-fit: contain;
  }
  .header-text {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-weight: 800;
    font-size: 11pt;
    color: #0F172A; /* Slate 900 */
    letter-spacing: -0.01em;
  }
  .header-tag {
    font-size: 8.5pt;
    color: #64748B;
    text-transform: uppercase;
    letter-spacing: 0.08em;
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
    border-top: 1px solid rgba(15,23,42,0.06);
    padding-top: 4mm;
    font-size: 8.5pt;
    color: #64748B;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  /* Typography */
  h1, h2, h3, h4 {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-weight: 800;
    margin: 0;
    color: #0F172A; /* Slate 900 */
  }
  h2 {
    font-size: 20pt;
    margin-bottom: 5mm;
    font-weight: 800;
    letter-spacing: -0.02em;
    border-left: 4px solid #2563EB;
    padding-left: 4mm;
    line-height: 1.2;
  }
  h3 {
    font-size: 13.5pt;
    color: #2563EB;
    margin-top: 5mm;
    margin-bottom: 3mm;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  h4 {
    font-size: 10.5pt;
    color: #0F172A;
    margin-bottom: 2mm;
    font-weight: 700;
  }
  p {
    font-size: 10pt;
    line-height: 1.6;
    color: #475569; /* Slate 600 */
    margin-top: 0;
    margin-bottom: 4mm;
  }
  ul {
    margin-top: 0;
    margin-bottom: 4mm;
    padding-left: 5mm;
  }
  li {
    font-size: 9.5pt;
    line-height: 1.6;
    color: #475569;
    margin-bottom: 1.5mm;
  }
  blockquote {
    border-left: 3px solid #2563EB;
    padding-left: 5mm;
    margin: 6mm 0;
    font-style: italic;
    color: #334155;
    font-size: 11pt;
    line-height: 1.6;
    background-color: #F8FAFC;
    padding-top: 3.5mm;
    padding-bottom: 3.5mm;
    border-radius: 0 3mm 3mm 0;
  }
  
  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 4mm;
    margin-bottom: 5mm;
    font-size: 9pt;
  }
  th {
    background-color: #F1F5F9;
    color: #0F172A;
    font-weight: 700;
    text-transform: uppercase;
    font-size: 7.5pt;
    letter-spacing: 0.05em;
    padding: 3mm 3.5mm;
    text-align: left;
    border-bottom: 2px solid #E2E8F0;
  }
  td {
    padding: 3mm 3.5mm;
    border-bottom: 1px solid #F1F5F9;
    color: #475569;
    vertical-align: top;
    line-height: 1.5;
  }
  tr:hover td {
    background-color: #F8FAFC;
    color: #0F172A;
  }
  
  /* Grids & Cards */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4.5mm; }
  
  .panel-card {
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 4mm;
    padding: 5mm;
    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  }
  .panel-card h4 {
    color: #2563EB;
    margin-bottom: 1.5mm;
    font-size: 11pt;
  }
  
  /* Cover Specifics */
  .cover-box {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
  }
  .cover-mid h1 {
    font-size: 38pt;
    font-weight: 900;
    line-height: 1.1;
    margin-top: 6mm;
    margin-bottom: 4mm;
    background: linear-gradient(135deg, #FFFFFF, #94A3B8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .cover-mid p {
    font-size: 14pt;
    color: #3B82F6;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-weight: 700;
    margin-bottom: 1mm;
  }
  .cover-mid span {
    font-size: 10pt;
    color: #64748B;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  .cover-logo-img {
    height: 12mm;
    object-fit: contain;
    margin-bottom: 12mm;
  }
  .cover-bottom {
    border-top: 1.5px solid rgba(255,255,255,0.08);
    padding-top: 6mm;
    display: flex;
    justify-content: space-between;
    font-size: 9pt;
    color: #64748B;
    font-weight: 500;
  }
  
  /* Metrics & Timeline */
  .metric-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4.5mm;
    margin-top: 4mm;
  }
  .metric-block {
    text-align: center;
    background: #F8FAFC;
    padding: 5mm 3mm;
    border-radius: 4mm;
    border: 1px solid #E2E8F0;
    border-top: 3px solid #2563EB;
  }
  .metric-block .num {
    font-size: 24pt;
    font-weight: 900;
    color: #0F172A;
    font-family: 'Plus Jakarta Sans', sans-serif;
    margin-bottom: 1mm;
  }
  .metric-block .lbl {
    font-size: 8pt;
    color: #64748B;
    text-transform: uppercase;
    font-weight: 700;
    letter-spacing: 0.05em;
  }
  
  .timeline-flow {
    display: flex;
    flex-direction: column;
    gap: 3.5mm;
    margin-top: 4mm;
  }
  .timeline-row {
    display: flex;
    gap: 5mm;
  }
  .timeline-left {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-weight: 800;
    font-size: 11pt;
    color: #2563EB;
    width: 20mm;
    text-align: right;
  }
  .timeline-right {
    flex: 1;
    border-left: 2px solid #E2E8F0;
    padding-left: 4.5mm;
    padding-bottom: 1.5mm;
  }
  .timeline-right h4 {
    margin-bottom: 1mm;
  }
  
  /* Team Grid Specifics */
  .team-avatar {
    width: 55px;
    height: 55px;
    border-radius: 50%;
    border: 2px solid #2563EB;
    overflow: hidden;
    margin: 0 auto 3mm;
  }
  .team-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

// Build pages HTML array
const totalPages = 23;
let pagesHtml = "";

// Page 1: Cover Page (Dark Theme)
pagesHtml += `
<div class="page-cover">
  <div class="cover-box">
    <div>
      <img src="${logoWhitePath}" class="cover-logo-img" alt="WebFarm Wordmark Logo">
    </div>
    <div class="cover-mid">
      <span>Corporate Scoping Portfolio</span>
      <h1>Executive Company Profile</h1>
      <p>Digital Transformation & Product Engineering Partner</p>
      <div style="width: 15mm; height: 1.5mm; background-color: #2563EB; margin-top: 4mm; border-radius: 0.5mm;"></div>
    </div>
    <div class="cover-bottom">
      <div>WWW.WEBFARMTECH.COM</div>
      <div>TAMIL NADU, INDIA</div>
      <div>CONFIDENTIAL · 2026</div>
    </div>
  </div>
</div>`;

// Page 2: Executive Message
let pf = getPageFrame(2);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Executive Message</h2>
  <p style="font-size: 12pt; color: #2563EB; margin-bottom: 5mm; font-weight: 600; font-family: 'Plus Jakarta Sans', sans-serif;">Streamlining Business Operations through Engineering Craftsmanship</p>
  <blockquote>
    "At WebFarm Technology, we operate as a focused, founder-led product engineering partner. We believe that software systems should simplify your everyday work—not add to it.
    <br><br>
    We partner with early-stage startups and growing businesses in India to design clean, secure, and reliable software. When you work with us, you communicate directly with the builders. Let's map your next system with clarity and precision."
  </blockquote>
  <div style="margin-top: 8mm; display: flex; align-items: center; gap: 4mm;">
    <div style="width: 18mm; height: 18mm; border-radius: 50%; overflow: hidden; border: 1.5px solid #2563EB;">
      <img src="${founderPath}" style="width:100%; height:100%; object-fit:cover;">
    </div>
    <div>
      <strong style="color: #0F172A; display: block; font-size: 10.5pt;">Sulthanul Arief</strong>
      <span style="font-size: 8.5pt; color: #64748B; font-weight: bold; text-transform: uppercase;">Founder, CEO & CTO, WebFarm Technology</span>
      <br>
      <span style="font-size: 8.5pt; color: #2563EB; font-family: monospace;">arief@webfarmtech.com</span>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 3: About Us (Our Philosophy)
pf = getPageFrame(3);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>About WebFarm</h2>
  <p style="font-size: 11pt; font-weight: 600; color: #0F172A;">We design and develop digital platforms that improve operational efficiency and support long-term business growth.</p>
  <p>WebFarm Technology is a technology consulting and product engineering partner. We specialize in helping businesses automate workflows, modernize database structures, and scale operations securely.</p>
  
  <h3>Our Engineering Philosophy</h3>
  <div class="grid-2" style="margin-top: 4mm;">
    <div class="panel-card">
      <h4 style="color:#2563EB;">01 / High Performance</h4>
      <p style="margin: 0; font-size: 9pt;">We write lightweight, pre-rendered React and Next.js applications, avoiding heavy bloated frameworks to ensure microsecond render times.</p>
    </div>
    <div class="panel-card">
      <h4 style="color:#2563EB;">02 / Data System Integrity</h4>
      <p style="margin: 0; font-size: 9pt;">We model data tables using normalized database structures (3NF), ensuring absolute record consistency across POS and inventory operations.</p>
    </div>
  </div>
  
  <p style="margin-top: 6mm;">We reject stock template solutions and focus instead on crafting robust backend database routers, optimized caches, and responsive client layouts tailored to your exact operational requirements.</p>
  ${pf.footer}
</div>`;

// Page 4: Corporate Vision & Mission
pf = getPageFrame(4);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Corporate Vision & Mission</h2>
  <p style="margin-bottom: 6mm;">We structure our technology roadmaps around clear corporate goals:</p>
  
  <div style="display: flex; flex-direction: column; gap: 5mm; margin-top: 4mm;">
    <div class="panel-card" style="border-left: 4px solid #2563EB;">
      <h3 style="margin-top: 0; margin-bottom: 2mm; color:#0F172A; font-size:12pt;">Our Vision</h3>
      <p style="margin: 0; font-size:9.5pt;">To engineer clean, reliable business systems that empower small businesses and startups in India to scale with absolute confidence and data security.</p>
    </div>
    <div class="panel-card" style="border-left: 4px solid #8B5CF6;">
      <h3 style="margin-top: 0; margin-bottom: 2mm; color:#0F172A; font-size:12pt;">Our Mission</h3>
      <p style="margin: 0; font-size:9.5pt;">To eliminate operational inefficiency by replacing manual spreadsheets, paper forms, and slow legacy databases with unified, automated, and secure digital platforms.</p>
    </div>
  </div>
  
  <p style="margin-top: 6mm;">We believe software should serve as a key business asset on your balance sheet, generating proprietary Intellectual Property (IP) that increases corporate valuation.</p>
  ${pf.footer}
</div>`;

// Page 5: Core Corporate Values
pf = getPageFrame(5);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Core Corporate Values</h2>
  <p style="margin-bottom: 6mm;">Our engineering and business decisions are guided by four foundational commitments:</p>
  
  <div class="grid-2">
    <div class="panel-card">
      <h4 style="color:#2563EB; font-size:11pt;">01 / Engineering Craftsmanship</h4>
      <p style="margin: 0; font-size: 9pt;">We write maintainable, type-safe code using structured modules that external developers can easily read, audit, and scale.</p>
    </div>
    <div class="panel-card">
      <h4 style="color:#2563EB; font-size:11pt;">02 / Data Transparency</h4>
      <p style="margin: 0; font-size: 9pt;">No hidden middleware or lock-in licenses. We provide client stakeholders with direct staging links and complete code repository ownership.</p>
    </div>
    <div class="panel-card">
      <h4 style="color:#2563EB; font-size:11pt;">03 / Security-by-Design</h4>
      <p style="margin: 0; font-size: 9pt;">We sanitize form entries, parameterize SQL queries, hash credentials, and enforce SSL across all deployment routes.</p>
    </div>
    <div class="panel-card">
      <h4 style="color:#2563EB; font-size:11pt;">04 / Founder-Led Accountability</h4>
      <p style="margin: 0; font-size: 9pt;">By eliminating account manager layers, client feedback is received and implemented directly by our core software engineers.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 6: Meet the Founder (Story)
pf = getPageFrame(6);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Founder & CTO Story</h2>
  <div style="display: flex; gap: 8mm; margin-top: 6mm;">
    <div style="flex: 1.2;">
      <h3>Scoping System Architectures</h3>
      <p>WebFarm Technology was founded by Sulthanul Arief to address a key bottleneck in agency software delivery: the breakdown in communication between business goals and database engineering.</p>
      <p>Arief coordinates the backend relational models, API routing strategies, and deployment configurations for every client system. His background in full-stack product engineering shapes our focus on clean code and type safety.</p>
      <blockquote style="font-size: 10pt; padding: 3mm 4mm; margin-top: 4mm;">
        "We build software that solves actual operational issues. If a database structure is unoptimized, no amount of frontend styling can save the system's performance."
      </blockquote>
    </div>
    <div style="flex: 0.8; text-align: center;">
      <div style="width: 45mm; height: 55mm; border-radius: 3mm; overflow: hidden; border: 1px solid #E2E8F0; margin: 0 auto; background-color: #F1F5F9;">
        <img src="${founderPath}" style="width:100%; height:100%; object-fit:cover;">
      </div>
      <p style="margin-top: 3mm; font-size: 9pt;"><strong style="color: #0F172A;">Sulthanul Arief</strong><br><span style="font-size: 8pt; color: #64748B;">Founder, CEO & CTO</span></p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 7: Meet our Core Team
pf = getPageFrame(7);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Core Engineering Team</h2>
  <p style="margin-bottom: 6mm;">Our team is lean, technical, and directly accountable. We eliminate administrative overhead to maintain focus on code delivery.</p>
  
  <div class="grid-3" style="margin-top: 6mm;">
    <div class="panel-card" style="text-align: center; border-top: 3px solid #2563EB; padding: 4.5mm 3.5mm;">
      <div class="team-avatar"><img src="${founderPath}"></div>
      <h4 style="font-size:10.5pt; color:#0F172A; margin-bottom:1mm;">Sulthanul Arief</h4>
      <p style="font-size: 8pt; color: #64748B; font-weight: bold; margin-bottom: 2mm; text-transform: uppercase;">Founder, CEO & CTO</p>
      <p style="font-size: 8.5pt; line-height: 1.4; color: #475569; min-height: 16mm;">Manages system architecture, relational database design, and secure API gateways.</p>
      <span style="font-size: 8pt; color: #2563EB; font-family: monospace; font-weight: bold;">arief@webfarmtech.com</span>
    </div>
    <div class="panel-card" style="text-align: center; border-top: 3px solid #2563EB; padding: 4.5mm 3.5mm;">
      <div class="team-avatar"><img src="${cofounderPath}"></div>
      <h4 style="font-size:10.5pt; color:#0F172A; margin-bottom:1mm;">Gulam Ghouse</h4>
      <p style="font-size: 8pt; color: #64748B; font-weight: bold; margin-bottom: 2mm; text-transform: uppercase;">Co-Founder</p>
      <p style="font-size: 8.5pt; line-height: 1.4; color: #475569; min-height: 16mm;">Coordinates client relationships, business requirements, and milestone scoping.</p>
      <span style="font-size: 8pt; color: #2563EB; font-family: monospace; font-weight: bold;">gulam@webfarmtech.com</span>
    </div>
    <div class="panel-card" style="text-align: center; border-top: 3px solid #2563EB; padding: 4.5mm 3.5mm;">
      <div class="team-avatar"><img src="${engineerPath}"></div>
      <h4 style="font-size:10.5pt; color:#0F172A; margin-bottom:1mm;">Syed Sulthan</h4>
      <p style="font-size: 8pt; color: #64748B; font-weight: bold; margin-bottom: 2mm; text-transform: uppercase;">Product Engineer</p>
      <p style="font-size: 8.5pt; line-height: 1.4; color: #475569; min-height: 16mm;">Develops responsive layouts, client routing logic, and mobile coordinate trackers.</p>
      <span style="font-size: 8pt; color: #2563EB; font-family: monospace; font-weight: bold;">syed@webfarmtech.com</span>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 8: Why Startups & SMEs Choose WebFarm
pf = getPageFrame(8);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Direct Access. Zero Overhead.</h2>
  <p>Traditional agencies route technical briefings through account managers, leading to misunderstandings and delivery delays. We operate on a direct engineering model.</p>
  
  <div style="display: flex; flex-direction: column; gap: 4mm; margin-top: 4.5mm;">
    <div class="panel-card" style="border-left: 3px solid #2563EB; padding: 4mm 5mm;">
      <h4 style="margin-bottom: 1mm; font-size:11.5pt;">Direct Developer Access</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5; color: #475569;">You collaborate directly with our builders. This ensures database schema updates, dashboard edits, and client feedback are implemented with absolute accuracy.</p>
    </div>
    <div class="panel-card" style="border-left: 3px solid #2563EB; padding: 4mm 5mm;">
      <h4 style="margin-bottom: 1mm; font-size:11.5pt;">Rapid Interactive Prototyping</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5; color: #475569;">We map and refine workflows in Figma before writing code. This allows stakeholders to click through, validate, and sign off on layout states early.</p>
    </div>
    <div class="panel-card" style="border-left: 3px solid #2563EB; padding: 4mm 5mm;">
      <h4 style="margin-bottom: 1mm; font-size:11.5pt;">Complete Code Handovers</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5; color: #475569;">We deliver fully documented TypeScript repositories. There are no proprietary lock-in licensing terms; you maintain full code and database ownership.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 9: Corporate Timeline (Our Journey)
pf = getPageFrame(9);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Corporate Timeline</h2>
  <p>A timeline of our development milestones as we construct core operational systems:</p>
  
  <div class="timeline-flow" style="margin-top: 6mm;">
    <div class="timeline-row">
      <div class="timeline-left">2025</div>
      <div class="timeline-right">
        <h4>Foundation & Portal Launch</h4>
        <p style="margin: 0; font-size: 9pt; color: #475569;">Founded in Tamil Nadu, India. Deployed the main corporate portal configured with dynamic sitemaps and metadata tags.</p>
      </div>
    </div>
    <div class="timeline-row">
      <div class="timeline-left">Q3 2025</div>
      <div class="timeline-right">
        <h4>Relational CRM Deployment</h4>
        <p style="margin: 0; font-size: 9pt; color: #475569;">Developed and deployed our custom lead-intake CRM to centralize client data grids and track sales pipelines.</p>
      </div>
    </div>
    <div class="timeline-row">
      <div class="timeline-left">Q1 2026</div>
      <div class="timeline-right">
        <h4>FusionERP Architecture Design</h4>
        <p style="margin: 0; font-size: 9pt; color: #475569;">Initiated database schema design for FusionERP, creating normalized data models for HR, POS, and stock tracking.</p>
      </div>
    </div>
    <div class="timeline-row">
      <div class="timeline-left">Q3 2026</div>
      <div class="timeline-right">
        <h4>DropTaxi Dispatch MVP</h4>
        <p style="margin: 0; font-size: 9pt; color: #475569;">Configured in-memory cache workflows to optimize vehicle GPS coordinate retrieval and fare calculations.</p>
      </div>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 10: Verified Operations Metrics
pf = getPageFrame(10);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Core Scoping Metrics</h2>
  <p style="margin-bottom: 6mm;">We track our capacity through concrete project requirements, avoiding inflated marketing stats:</p>
  
  <div class="metric-grid" style="margin-top: 6mm;">
    <div class="metric-block">
      <div class="num">5+</div>
      <div class="lbl">Services Scoped</div>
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
  
  <div class="panel-card" style="margin-top: 6mm; border-left: 3px solid #2563EB;">
    <p style="margin: 0; font-size: 9.5pt; color: #0F172A; font-weight: 600;">Active R&D Pipelines: <strong>2 Internal SaaS Solutions</strong> (FusionERP & DropTaxi Dispatch)</p>
  </div>
  ${pf.footer}
</div>`;

// Page 11: Service Pillars Overview
pf = getPageFrame(11);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Business Automation & Engineering Services</h2>
  <p style="margin-bottom: 6mm;">We align custom software with specific operational goals, focusing on systems that save time and reduce manual entry errors.</p>
  
  <div class="grid-2" style="margin-top: 4.5mm;">
    <div class="panel-card">
      <h4>01 / Web Portals</h4>
      <p style="margin:0; font-size: 8.5pt; line-height: 1.5; color: #475569;">Custom client portals and administrative dashboards designed to coordinate operational data in real-time.</p>
    </div>
    <div class="panel-card">
      <h4>02 / Mobile Products</h4>
      <p style="margin:0; font-size: 8.5pt; line-height: 1.5; color: #475569;">Offline-ready mobile applications built to keep logistics, field reports, and coordinates synced.</p>
    </div>
    <div class="panel-card">
      <h4>03 / Enterprise ERP</h4>
      <p style="margin:0; font-size: 8.5pt; line-height: 1.5; color: #475569;">Modular operations software designed to unify accounting, payroll, and stock levels without licensing overhead.</p>
    </div>
    <div class="panel-card">
      <h4>04 / AI Integrations</h4>
      <p style="margin:0; font-size: 8.5pt; line-height: 1.5; color: #475569;">Conversational document indexes and ticket routing models to handle repetitive administrative workloads.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 12: Custom Web Application Engineering
pf = getPageFrame(12);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Performance-Optimized Web Applications</h2>
  <p>We build web portals and responsive dashboards that load in milliseconds and keep data organized.</p>
  
  <h3>Our Technical Standard</h3>
  <ul>
    <li><strong>Pre-Rendered Routers:</strong> We structure front-ends using static pre-rendering to speed up page loads and ensure smooth indexing.</li>
    <li><strong>State Integrity:</strong> Client-side state hooks keep UI elements in sync with databases without reloading.</li>
    <li><strong>Form Protection:</strong> We sanitize input fields to block malicious scripts and SQL injection.</li>
  </ul>
  
  <div class="panel-card" style="margin-top: 5mm; background-color: #F8FAFC;">
    <h4 style="margin-bottom:1.5mm; font-size:10.5pt; color:#0F172A;">Frontend Tech Stack</h4>
    <p style="margin: 0; font-size: 9pt; line-height:1.5;">TypeScript | React | Next.js | Tailwind CSS | Vite</p>
  </div>
  ${pf.footer}
</div>`;

// Page 13: Mobile Product Development
pf = getPageFrame(13);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Offline-Aware Mobile Engineering</h2>
  <p>We build mobile applications that help field teams log coordinate updates and sync data reliably.</p>
  
  <h3>Our Engineering Focus</h3>
  <ul>
    <li><strong>Offline Local Caching:</strong> Enforce sync protocols so field agents can input logs in low-network regions. Data uploads automatically when reconnected.</li>
    <li><strong>Minimal Battery Drain:</strong> Optimized API polling and background requests ensure field devices run efficiently.</li>
    <li><strong>Cross-Platform Codebases:</strong> We build using unified codebases, delivering updates to iOS and Android stores simultaneously.</li>
  </ul>
  
  <div class="panel-card" style="margin-top: 5mm; background-color: #F8FAFC;">
    <h4 style="margin-bottom:1.5mm; font-size:10.5pt; color:#0F172A;">Mobile Tech Stack</h4>
    <p style="margin: 0; font-size: 9pt; line-height:1.5;">React Native | Expo | SQLite | Secure Store API | Mapbox Integration</p>
  </div>
  ${pf.footer}
</div>`;

// Page 14: Enterprise ERP & CRM Architectures
pf = getPageFrame(14);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Centralized Relational Operations</h2>
  <p>We build custom administrative platforms that centralize payroll, CRM, and inventory tracking without per-user licensing fees.</p>
  
  <h3>Relational Data Modeling</h3>
  <p>We model data tables using strict relational schemas to prevent record fragmentation. This ensures that when a transaction is logged at the point of sale (POS), stock counts and financial registers update instantly.</p>
  
  <h3>Role-Based Permissions</h3>
  <p>We structure system workspaces with clear role boundaries, ensuring that sensitive financial records, payroll summaries, and audit logs are only accessible to authorized administrators.</p>
  
  <div class="panel-card" style="margin-top: 4.5mm; background-color: #F8FAFC;">
    <h4 style="margin-bottom:1.5mm; font-size:10.5pt; color:#0F172A;">Backend & Database Stack</h4>
    <p style="margin: 0; font-size: 9pt; line-height:1.5;">PostgreSQL | MySQL | Redis Cache | Node.js | Express.js | Python</p>
  </div>
  ${pf.footer}
</div>`;

// Page 15: Target Industry Ecosystems
pf = getPageFrame(15);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Industries Served</h2>
  <p style="margin-bottom: 6mm;">We adapt the product engineering approach to each operating context:</p>
  
  <table style="margin-top: 4mm;">
    <thead>
      <tr>
        <th style="width: 25%;">Industry</th>
        <th>Our Systems Engineering Focus</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Manufacturing</strong></td>
        <td>Automate stock flow tracking, bill of materials (BOM), and warehouse inventory sync.</td>
      </tr>
      <tr>
        <td><strong>Logistics</strong></td>
        <td>Coordinate driver dispatching, coordinate caching, and mileage logs.</td>
      </tr>
      <tr>
        <td><strong>Retail & E-commerce</strong></td>
        <td>Centralize multi-store POS, invoicing, and stock tables.</td>
      </tr>
      <tr>
        <td><strong>Healthcare</strong></td>
        <td>Develop secure patient records management, booking schedulers, and compliance logs.</td>
      </tr>
      <tr>
        <td><strong>Startups</strong></td>
        <td>Build rapid Figma prototypes and launch functional MVP codebases.</td>
      </tr>
    </tbody>
  </table>
  ${pf.footer}
</div>`;

// Page 16: Agile Delivery Process
pf = getPageFrame(16);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Agile Delivery Process</h2>
  <p style="margin-bottom: 6mm;">We split project progress into 6 clear milestones to ensure alignment:</p>
  
  <div class="grid-2" style="margin-top: 4mm; gap: 4mm;">
    <div class="panel-card" style="padding: 4mm;">
      <h4 style="margin-bottom: 1.5mm; color: #2563EB;">01 / Discover</h4>
      <p style="margin:0; font-size:8.5pt; line-height:1.4;">Analyze manual processes, map data flows, and outline the relational schema constraints.</p>
    </div>
    <div class="panel-card" style="padding: 4mm;">
      <h4 style="margin-bottom: 1.5mm; color: #2563EB;">02 / Design</h4>
      <p style="margin:0; font-size:8.5pt; line-height:1.4;">Create interactive Figma wireframes to validate layout states before writing code.</p>
    </div>
    <div class="panel-card" style="padding: 4mm;">
      <h4 style="margin-bottom: 1.5mm; color: #2563EB;">03 / Develop</h4>
      <p style="margin:0; font-size:8.5pt; line-height:1.4;">Write modular frontend components, build secure APIs, and connect database tables.</p>
    </div>
    <div class="panel-card" style="padding: 4mm;">
      <h4 style="margin-bottom: 1.5mm; color: #2563EB;">04 / Test</h4>
      <p style="margin:0; font-size:8.5pt; line-height:1.4;">Run automated unit testing and perform manual regression checkouts on target browsers.</p>
    </div>
    <div class="panel-card" style="padding: 4mm;">
      <h4 style="margin-bottom: 1.5mm; color: #2563EB;">05 / Deploy</h4>
      <p style="margin:0; font-size:8.5pt; line-height:1.4;">Deploy to secure cloud VPS host servers with active SSL configurations.</p>
    </div>
    <div class="panel-card" style="padding: 4mm;">
      <h4 style="margin-bottom: 1.5mm; color: #2563EB;">06 / Support</h4>
      <p style="margin:0; font-size:8.5pt; line-height:1.4;">Provide complete database and codebase handover keys with active SLA support.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 17: Quality Assurance & Code Integrity
pf = getPageFrame(17);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Quality Assurance & Standards</h2>
  <p>We follow strict engineering practices to keep codebases stable and prevent build failures:</p>
  
  <div style="display: flex; flex-direction: column; gap: 4mm; margin-top: 5mm;">
    <div class="panel-card" style="border-left: 3px solid #8B5CF6; padding: 4.5mm;">
      <h4 style="color: #8B5CF6; margin-bottom:1.5mm;">Strict Type Definitions</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5;">We enforce type safety across all database queries and UI templates, preventing parameter references from breaking during compile time.</p>
    </div>
    <div class="panel-card" style="border-left: 3px solid #8B5CF6; padding: 4.5mm;">
      <h4 style="color: #8B5CF6; margin-bottom:1.5mm;">Automated Lint Checks</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5;">Every codebase runs automated linter audits before commits, keeping code styles clean and consistent across the team.</p>
    </div>
    <div class="panel-card" style="border-left: 3px solid #8B5CF6; padding: 4.5mm;">
      <h4 style="color: #8B5CF6; margin-bottom:1.5mm;">Manual Usability Sweeps</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5;">We run manual checks on multiple screen configurations before major updates are pushed to production servers, ensuring alignments remain perfect.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 18: Security & Compliance Commitments
pf = getPageFrame(18);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Security by Design</h2>
  <p>We build security directly into our application architecture, rather than treating it as an afterthought:</p>
  
  <div style="display: flex; flex-direction: column; gap: 5mm; margin-top: 5mm;">
    <div class="panel-card" style="padding: 4.5mm;">
      <h4>01 / Encrypted Data Transmission</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5; color: #475569;">All database API routes run over secure HTTPS channels, sanitizing form inputs to prevent SQL injections or scripting attacks.</p>
    </div>
    <div class="panel-card" style="padding: 4.5mm;">
      <h4>02 / Credential Protection</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5; color: #475569;">We use secure, standard password hashing methods for all database records, preventing plain-text credential leaks.</p>
    </div>
    <div class="panel-card" style="padding: 4.5mm;">
      <h4>03 / Automatic Data Backups</h4>
      <p style="margin: 0; font-size: 9pt; line-height: 1.5; color: #475569;">We configure cron scripts to run daily, automated backups to secure, off-site cloud storage, ensuring operations can recover quickly from failures.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 19: Flexible Engagement Models
pf = getPageFrame(19);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Engagement & Partnership Models</h2>
  <p style="margin-bottom: 6mm;">We structure our collaboration to fit your project timeline, offering transparent payment milestones:</p>
  
  <div class="grid-3" style="margin-top: 6mm;">
    <div class="panel-card" style="border-top: 3px solid #2563EB; padding: 4.5mm 3.5mm;">
      <h4>Dedicated Capacity</h4>
      <p style="font-size: 8.5pt; line-height: 1.5; margin-bottom: 0;">Reserve regular engineering hours for continuous system updates, feature sprints, and maintenance logs.</p>
    </div>
    <div class="panel-card" style="border-top: 3px solid #2563EB; padding: 4.5mm 3.5mm;">
      <h4>Fixed-Scope Projects</h4>
      <p style="font-size: 8.5pt; line-height: 1.5; margin-bottom: 0;">Defined deliverables mapped to structured timelines, perfect for building and launching MVPs.</p>
    </div>
    <div class="panel-card" style="border-top: 3px solid #2563EB; padding: 4.5mm 3.5mm;">
      <h4>Support SLAs</h4>
      <p style="font-size: 8.5pt; line-height: 1.5; margin-bottom: 0;">Committed response windows covering cloud server metrics, SSL updates, and data backup auditing.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 20: Support & Maintenance Retainers
pf = getPageFrame(20);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Post-Launch Support SLAs</h2>
  <p>Deploying software is only the first step. We offer support retainers to keep your systems stable and secure:</p>
  
  <div class="panel-card" style="margin-top: 6mm;">
    <h3 style="margin-top:0; color:#0F172A;">Committed Maintenance Scopes</h3>
    <p style="margin-bottom: 4mm; font-size: 9.5pt;">Our support plans are built around active checkouts rather than idle standby:</p>
    <ul>
      <li><strong>Infrastructure Health Checks:</strong> Weekly checks of database query execution speeds and VPS storage health.</li>
      <li><strong>Backup Auditing:</strong> Verifying that scheduled cron backups run successfully and remain uncorrupted.</li>
      <li><strong>Framework Upgrades:</strong> Deploying dependency packages to keep application libraries secure.</li>
    </ul>
  </div>
  ${pf.footer}
</div>`;

// Page 21: Case Studies (Deployed Solutions)
pf = getPageFrame(21);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Operational Case Studies</h2>
  <p>Real technical problems resolved for our pilot clients and in-house architectures:</p>
  
  <div class="grid-2" style="margin-top: 6mm;">
    <div class="panel-card">
      <h3 style="margin-top:0; font-size:11.5pt;">Case Study: Custom CRM</h3>
      <p style="font-size: 8.5pt; line-height: 1.5;"><strong>Problem:</strong> Fragmented customer inquiries and briefs scattered across emails caused follow-up delays.</p>
      <p style="font-size: 8.5pt; line-height: 1.5;"><strong>Solution:</strong> Built a central lead-intake dashboard using Next.js and SQL relational data tables.</p>
      <p style="font-size: 8.5pt; line-height: 1.5; margin-bottom: 0;"><strong>Outcome:</strong> 100% of briefs centralized, with visible progress metrics and logs.</p>
    </div>
    <div class="panel-card">
      <h3 style="margin-top:0; font-size:11.5pt;">Case Study: Dispatch Caching</h3>
      <p style="font-size: 8.5pt; line-height: 1.5;"><strong>Problem:</strong> Slow API query speeds when retrieving vehicle coordinate updates during peak transaction traffic.</p>
      <p style="font-size: 8.5pt; line-height: 1.5;"><strong>Solution:</strong> Implemented in-memory coordinate caches to store driver positions before database batch updates.</p>
      <p style="font-size: 8.5pt; line-height: 1.5; margin-bottom: 0;"><strong>Outcome:</strong> Reduced coordinates lookup speeds to milliseconds, keeping fleet trackers responsive.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 22: Products in Development
pf = getPageFrame(22);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Internal SaaS Innovations</h2>
  <p>Alongside client projects, we invest in building our own software platforms to solve common operational challenges:</p>
  
  <div style="display: flex; flex-direction: column; gap: 5mm; margin-top: 5mm;">
    <div class="panel-card">
      <h4>FusionERP (Private Beta)</h4>
      <p style="margin: 0; font-size: 9pt; line-height:1.5;">A unified operational platform that connects payroll, CRM, and stock logs into one secure system without monthly user licensing overhead. Main database structured in 3NF.</p>
    </div>
    <div class="panel-card">
      <h4>DropTaxi Dispatch (MVP in Progress)</h4>
      <p style="margin: 0; font-size: 9pt; line-height:1.5;">A fleet logistics manager that uses in-memory caching to optimize driver dispatching and route fare calculations across multiple vehicle classes.</p>
    </div>
  </div>
  ${pf.footer}
</div>`;

// Page 23: Contact Details
pf = getPageFrame(23);
pagesHtml += `
<div class="page-content">
  ${pf.header}
  <h2>Contact Information</h2>
  <p style="margin-bottom: 8mm;">Get in touch directly with our founders to discuss your software scoping requirements:</p>
  
  <div class="panel-card" style="margin-bottom: 6mm;">
    <h3 style="margin-top:0; color:#0F172A;">WebFarm Technology</h3>
    <table style="margin: 0; font-size: 9.5pt;">
      <tbody>
        <tr>
          <td style="width: 30%; border:none; padding: 2.5mm 0; font-weight: bold; color: #0F172A;">Website</td>
          <td style="border:none; padding: 2.5mm 0; color: #2563EB;">www.webfarmtech.com</td>
        </tr>
        <tr>
          <td style="border:none; padding: 2.5mm 0; font-weight: bold; color: #0F172A;">Intake Email</td>
          <td style="border:none; padding: 2.5mm 0; color: #2563EB;">hello@webfarmtech.com</td>
        </tr>
        <tr>
          <td style="border:none; padding: 2.5mm 0; font-weight: bold; color: #0F172A;">Support Desk</td>
          <td style="border:none; padding: 2.5mm 0; color: #2563EB;">support@webfarmtech.com</td>
        </tr>
        <tr>
          <td style="border:none; padding: 2.5mm 0; font-weight: bold; color: #0F172A;">Mobile Phone</td>
          <td style="border:none; padding: 2.5mm 0; color: #334155;">+91 8248566678</td>
        </tr>
        <tr>
          <td style="border:none; padding: 2.5mm 0; font-weight: bold; color: #0F172A;">Office Address</td>
          <td style="border:none; padding: 2.5mm 0; color: #334155;">Collectorate Colony, Aminjikarai, Chennai, Greater Chennai, Tamil Nadu 600029</td>
        </tr>
      </tbody>
    </table>
  </div>
  
  <p style="font-size: 9pt; color:#64748B; font-style:italic; text-align:center; margin-top:8mm;">Registered MSME (Udyam Registered Enterprise) · Serving clients worldwide</p>
  ${pf.footer}
</div>`;

// Helper to construct header footer frame object
function getPageFrame(index) {
  return {
    header: `
    <div class="header">
      <div class="header-logo-container">
        <img src="${iconPath}" class="header-logo-img" alt="WebFarm Monogram">
        <span class="header-text">WebFarm Technology</span>
      </div>
      <div class="header-tag">Company Profile</div>
    </div>`,
    footer: `
    <div class="footer">
      <div>© 2026 WebFarm Technology</div>
      <div>Page ${index} of ${totalPages}</div>
    </div>`
  };
}

// Helper to wrap the page in head and script structures
function createHtmlDocument(title, pagesContent, landscape = false) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>WebFarm Technology — ${title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@700;800;900&display=swap" rel="stylesheet">
  <style>
    ${css}
  </style>
</head>
<body>
  ${pagesContent}
</body>
</html>`;
}

// Compile HTML to PDF using Headless Edge
function compileHtmlToPdf(htmlContent, destPdfPath, landscape = false) {
  const tempHtmlPath = path.join(root, "temp_render_company_profile.html");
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

// Write the compiled HTML
const finalHtml = createHtmlDocument("Company Profile", pagesHtml, false);
fs.writeFileSync(path.join(destDir, "index.html"), finalHtml);

// Compile PDF via Headless Edge
compileHtmlToPdf(finalHtml, path.join(destDir, "company-profile.pdf"), false);

console.log("🌟 Company Profile compiled successfully! HTML and PDF written to webfarm-standard/company-profile/.");

