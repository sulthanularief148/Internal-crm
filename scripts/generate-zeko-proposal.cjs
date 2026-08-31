const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const destDir = path.join(root, "webfarm-standard", "zeko-proposal");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

const logoWhitePath = path.join(root, "public", "logo-white.svg").replace(/\\/g, "/");
const logoDarkPath = path.join(root, "public", "logo.svg").replace(/\\/g, "/");

// ─── PROPOSAL HTML ──────────────────────────────────────────────────────────

const proposalHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Digital Transformation Proposal — Zeko Groups</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', sans-serif;
      color: #1e293b;
      background: #f8fafc;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* ── PAGE SHELL ── */
    .page {
      width: 210mm;
      height: 297mm;
      page-break-after: always;
      position: relative;
      overflow: hidden;
    }
    .page:last-child { page-break-after: auto; }

    /* ══════════════════════════════════════════════
       COVER PAGE
    ══════════════════════════════════════════════ */
    .cover {
      background: #020617;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 14mm 14mm 12mm 14mm;
    }
    .cover::before {
      content: '';
      position: absolute;
      top: -30mm;
      right: -30mm;
      width: 130mm;
      height: 130mm;
      background: radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%);
      pointer-events: none;
    }
    .cover::after {
      content: '';
      position: absolute;
      bottom: -20mm;
      left: -20mm;
      width: 100mm;
      height: 100mm;
      background: radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%);
      pointer-events: none;
    }
    .cover-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      position: relative;
      z-index: 1;
    }
    .cover-logo { height: 8mm; }
    .cover-badge {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: rgba(255,255,255,0.5);
      border: 1px solid rgba(255,255,255,0.12);
      padding: 1.5mm 4mm;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 1.5mm;
    }
    .cover-badge-dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: #22c55e;
      flex-shrink: 0;
    }
    .cover-mid {
      position: relative;
      z-index: 1;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 12mm 0 8mm;
    }
    .cover-eyebrow {
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: #3b82f6;
      margin-bottom: 5mm;
    }
    .cover-headline {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 30pt;
      font-weight: 900;
      color: #ffffff;
      line-height: 1.08;
      letter-spacing: -0.025em;
      margin-bottom: 4mm;
    }
    .cover-headline .accent { color: #3b82f6; }
    .cover-subline {
      font-size: 10pt;
      font-weight: 400;
      color: rgba(255,255,255,0.55);
      line-height: 1.7;
      max-width: 140mm;
    }
    .cover-divider {
      width: 20mm;
      height: 1px;
      background: linear-gradient(90deg, #3b82f6, transparent);
      margin: 6mm 0;
    }
    .cover-client-info {
      display: flex;
      gap: 8mm;
      margin-top: 6mm;
    }
    .cover-info-block {}
    .cover-info-label {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: rgba(255,255,255,0.35);
      margin-bottom: 1mm;
    }
    .cover-info-value {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 9pt;
      font-weight: 700;
      color: rgba(255,255,255,0.9);
    }
    .cover-metrics-row {
      display: flex;
      gap: 0;
      border-top: 1px solid rgba(255,255,255,0.06);
      border-bottom: 1px solid rgba(255,255,255,0.06);
      padding: 5mm 0;
      margin-top: 8mm;
    }
    .cover-metric {
      flex: 1;
      padding: 0 6mm;
      border-right: 1px solid rgba(255,255,255,0.06);
    }
    .cover-metric:first-child { padding-left: 0; }
    .cover-metric:last-child { border-right: none; }
    .cover-metric-num {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 17pt;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: -0.02em;
    }
    .cover-metric-num .unit { font-size: 11pt; color: #3b82f6; }
    .cover-metric-label {
      font-size: 7.5pt;
      color: rgba(255,255,255,0.4);
      font-weight: 500;
      margin-top: 0.5mm;
    }
    .cover-bottom {
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .cover-from {
      font-size: 8pt;
      color: rgba(255,255,255,0.35);
    }
    .cover-from strong { color: rgba(255,255,255,0.65); }
    .cover-page-num {
      font-size: 8pt;
      color: rgba(255,255,255,0.2);
      letter-spacing: 0.05em;
    }

    /* ══════════════════════════════════════════════
       CONTENT PAGES
    ══════════════════════════════════════════════ */
    .page-content {
      background: #ffffff;
      padding: 18mm 16mm 14mm;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 5mm;
      border-bottom: 1.5px solid #f1f5f9;
      margin-bottom: 8mm;
    }
    .ph-logo { height: 5.5mm; }
    .ph-label {
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #94a3b8;
    }
    .page-footer {
      position: absolute;
      bottom: 8mm;
      left: 16mm;
      right: 16mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #f1f5f9;
      padding-top: 3mm;
      font-size: 7.5pt;
      color: #94a3b8;
      font-weight: 600;
    }

    /* ── SECTION TITLE ── */
    .section-eyebrow {
      font-size: 7.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #3b82f6;
      margin-bottom: 2mm;
    }
    .section-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 19pt;
      font-weight: 900;
      color: #0f172a;
      letter-spacing: -0.022em;
      line-height: 1.15;
      margin-bottom: 5mm;
    }
    .section-title .accent { color: #3b82f6; }
    .section-title .accent-gold { color: #f59e0b; }
    .section-body {
      font-size: 9.5pt;
      color: #475569;
      line-height: 1.75;
      margin-bottom: 6mm;
    }
    .section-body strong { color: #1e293b; font-weight: 600; }

    /* ── PROBLEM / PAIN CARDS ── */
    .pain-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4mm;
      margin-bottom: 6mm;
    }
    .pain-card {
      background: #fef2f2;
      border: 1.5px solid #fee2e2;
      border-radius: 4mm;
      padding: 4.5mm 5mm;
    }
    .pain-card-icon { font-size: 14pt; margin-bottom: 2mm; }
    .pain-card-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 9pt;
      font-weight: 800;
      color: #991b1b;
      margin-bottom: 1.5mm;
    }
    .pain-card-text {
      font-size: 8pt;
      color: #7f1d1d;
      line-height: 1.6;
    }

    /* ── SOLUTION CARDS ── */
    .solution-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4mm;
    }
    .solution-card {
      background: linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%);
      border: 1.5px solid #bfdbfe;
      border-radius: 4mm;
      padding: 5mm;
      position: relative;
      overflow: hidden;
    }
    .solution-card::after {
      content: '';
      position: absolute;
      top: 0; left: 0;
      width: 100%;
      height: 1mm;
      background: linear-gradient(90deg, #3b82f6, #8b5cf6);
    }
    .solution-card-num {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 22pt;
      font-weight: 900;
      color: rgba(59,130,246,0.12);
      line-height: 1;
      margin-bottom: 1mm;
    }
    .solution-card-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 9.5pt;
      font-weight: 800;
      color: #1e3a8a;
      margin-bottom: 2mm;
    }
    .solution-card-text {
      font-size: 8pt;
      color: #334155;
      line-height: 1.65;
    }
    .solution-card-tag {
      display: inline-block;
      margin-top: 2.5mm;
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #2563eb;
      background: rgba(37,99,235,0.08);
      padding: 0.8mm 2.5mm;
      border-radius: 2mm;
    }

    /* ── FULL-WIDTH FEATURE CARD ── */
    .feature-strip {
      background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
      border-radius: 4mm;
      padding: 5mm 6mm;
      margin-bottom: 4mm;
      display: flex;
      align-items: center;
      gap: 5mm;
      color: #fff;
    }
    .feature-strip-icon { font-size: 20pt; flex-shrink: 0; }
    .feature-strip-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 10pt;
      font-weight: 800;
      margin-bottom: 1.5mm;
    }
    .feature-strip-text { font-size: 8.5pt; color: rgba(255,255,255,0.65); line-height: 1.65; }

    /* ── NUMBERED LIST ── */
    .numbered-list { list-style: none; padding: 0; }
    .numbered-list li {
      display: flex;
      gap: 3.5mm;
      padding: 2.5mm 0;
      border-bottom: 1px solid #f1f5f9;
      align-items: flex-start;
      font-size: 9pt;
      color: #334155;
      line-height: 1.6;
    }
    .numbered-list li:last-child { border-bottom: none; }
    .num-badge {
      flex-shrink: 0;
      width: 5mm;
      height: 5mm;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6.5pt;
      font-weight: 900;
      color: #fff;
      margin-top: 0.5mm;
    }
    .num-strong { font-weight: 700; color: #0f172a; }

    /* ── PHASE TIMELINE ── */
    .phase-row {
      display: flex;
      gap: 4mm;
      align-items: stretch;
      margin-bottom: 3.5mm;
    }
    .phase-badge {
      flex-shrink: 0;
      width: 10mm;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      border-radius: 2.5mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 900;
      font-size: 7.5pt;
      text-align: center;
      line-height: 1.3;
      padding: 2mm 1mm;
    }
    .phase-card {
      flex: 1;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 2.5mm;
      padding: 3.5mm 4.5mm;
    }
    .phase-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5mm;
    }
    .phase-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 9pt;
      font-weight: 800;
      color: #0f172a;
    }
    .phase-duration {
      font-size: 7.5pt;
      font-weight: 700;
      color: #3b82f6;
      background: rgba(59,130,246,0.08);
      padding: 0.8mm 2mm;
      border-radius: 2mm;
    }
    .phase-items {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5mm;
    }
    .phase-item {
      font-size: 7.5pt;
      color: #475569;
      background: #fff;
      border: 1px solid #e2e8f0;
      padding: 0.8mm 2mm;
      border-radius: 1.5mm;
      font-weight: 500;
    }

    /* ── STAT ROW ── */
    .stat-row {
      display: flex;
      gap: 3mm;
      margin: 5mm 0;
    }
    .stat-box {
      flex: 1;
      border-radius: 3mm;
      padding: 4mm 5mm;
      text-align: center;
      border: 1.5px solid;
    }
    .stat-box.blue { background: #eff6ff; border-color: #bfdbfe; }
    .stat-box.purple { background: #f5f3ff; border-color: #ddd6fe; }
    .stat-box.emerald { background: #ecfdf5; border-color: #a7f3d0; }
    .stat-box.amber { background: #fffbeb; border-color: #fde68a; }
    .stat-num {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 18pt;
      font-weight: 900;
      letter-spacing: -0.02em;
      line-height: 1;
    }
    .blue .stat-num { color: #2563eb; }
    .purple .stat-num { color: #7c3aed; }
    .emerald .stat-num { color: #059669; }
    .amber .stat-num { color: #d97706; }
    .stat-label {
      font-size: 7.5pt;
      font-weight: 600;
      color: #475569;
      margin-top: 1mm;
      line-height: 1.4;
    }

    /* ── PACKAGE PRICING ── */
    .pricing-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 4mm;
      margin-top: 5mm;
    }
    .pricing-card {
      border-radius: 4mm;
      padding: 5mm 4.5mm;
      border: 1.5px solid #e2e8f0;
      background: #f8fafc;
      position: relative;
    }
    .pricing-card.featured {
      background: linear-gradient(135deg, #0f172a, #1e3a8a);
      border-color: transparent;
      color: #fff;
    }
    .pricing-card.featured .pricing-name { color: rgba(255,255,255,0.65); }
    .pricing-card.featured .pricing-price { color: #ffffff; }
    .pricing-card.featured .pricing-feature { color: rgba(255,255,255,0.7); border-bottom-color: rgba(255,255,255,0.08); }
    .pricing-card.featured .pricing-feature-check { color: #60a5fa; }
    .pricing-card.featured .pricing-cta {
      background: #3b82f6;
      color: #fff;
    }
    .featured-badge {
      position: absolute;
      top: -3mm;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(90deg, #3b82f6, #8b5cf6);
      color: #fff;
      font-size: 6.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      padding: 1mm 3mm;
      border-radius: 2mm;
      white-space: nowrap;
    }
    .pricing-name {
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #64748b;
      margin-bottom: 2mm;
    }
    .pricing-price {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 16pt;
      font-weight: 900;
      color: #0f172a;
      letter-spacing: -0.02em;
      margin-bottom: 3mm;
    }
    .pricing-price .currency { font-size: 10pt; font-weight: 700; }
    .pricing-price .period { font-size: 8pt; font-weight: 500; color: #64748b; }
    .pricing-features { margin-bottom: 4mm; }
    .pricing-feature {
      display: flex;
      align-items: flex-start;
      gap: 1.5mm;
      font-size: 7.5pt;
      color: #334155;
      padding: 1.5mm 0;
      border-bottom: 1px solid #f1f5f9;
      line-height: 1.4;
    }
    .pricing-feature:last-child { border-bottom: none; }
    .pricing-feature-check { color: #3b82f6; font-weight: 900; font-size: 8.5pt; flex-shrink: 0; }
    .pricing-cta {
      display: block;
      text-align: center;
      background: #f1f5f9;
      color: #334155;
      font-size: 8pt;
      font-weight: 700;
      padding: 2mm 4mm;
      border-radius: 2mm;
    }

    /* ── ROI TABLE ── */
    .roi-table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
    .roi-table th {
      background: #0f172a;
      color: #fff;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 3mm 4mm;
      text-align: left;
    }
    .roi-table td {
      padding: 2.5mm 4mm;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
      vertical-align: middle;
    }
    .roi-table tr:last-child td { border-bottom: none; }
    .roi-table tr:nth-child(even) td { background: #f8fafc; }
    .td-metric { font-weight: 600; color: #0f172a; }
    .td-before { color: #dc2626; font-weight: 600; }
    .td-after { color: #059669; font-weight: 700; }
    .td-uplift {
      background: linear-gradient(90deg, #eff6ff, transparent);
      color: #2563eb;
      font-weight: 800;
      border-radius: 2mm;
    }

    /* ── TEAM CARD ── */
    .team-row {
      display: flex;
      gap: 4mm;
      margin-top: 4mm;
    }
    .team-card {
      flex: 1;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 4mm;
      padding: 4.5mm 5mm;
      display: flex;
      gap: 3.5mm;
      align-items: flex-start;
    }
    .team-avatar {
      width: 10mm;
      height: 10mm;
      border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 9pt;
      color: #fff;
      flex-shrink: 0;
    }
    .team-avatar img {
      width: 10mm;
      height: 10mm;
      border-radius: 50%;
      object-fit: cover;
    }
    .team-name {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 9pt;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 0.5mm;
    }
    .team-role {
      font-size: 7.5pt;
      font-weight: 700;
      color: #3b82f6;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 1.5mm;
    }
    .team-bio { font-size: 7.5pt; color: #475569; line-height: 1.6; }

    /* ── TESTIMONIAL ── */
    .testimonial-card {
      background: linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%);
      border: 1.5px solid #bfdbfe;
      border-radius: 4mm;
      padding: 5mm 6mm;
      margin-bottom: 4mm;
      position: relative;
    }
    .testimonial-quote {
      font-size: 9.5pt;
      color: #1e293b;
      line-height: 1.7;
      font-style: italic;
      margin-bottom: 2.5mm;
    }
    .testimonial-quote::before {
      content: '\\201C';
      font-size: 24pt;
      color: #3b82f6;
      line-height: 0.7;
      vertical-align: bottom;
      margin-right: 0.5mm;
    }
    .testimonial-author { font-size: 8pt; font-weight: 700; color: #334155; }
    .testimonial-company { font-size: 7.5pt; color: #64748b; }

    /* ── CTA BACK PAGE ── */
    .cta-page {
      background: #020617;
      padding: 14mm 16mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .cta-page::before {
      content: '';
      position: absolute;
      top: 0; right: 0;
      width: 100mm;
      height: 100mm;
      background: radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%);
    }
    .cta-headline {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 28pt;
      font-weight: 900;
      color: #fff;
      letter-spacing: -0.025em;
      line-height: 1.1;
      margin-bottom: 4mm;
    }
    .cta-headline .gradient-text {
      background: linear-gradient(90deg, #3b82f6, #8b5cf6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .cta-sub {
      font-size: 10pt;
      color: rgba(255,255,255,0.55);
      line-height: 1.7;
      max-width: 140mm;
      margin-bottom: 8mm;
    }
    .cta-contacts {
      display: flex;
      gap: 5mm;
      margin-bottom: 10mm;
    }
    .cta-contact {
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 3mm;
      padding: 4mm 5mm;
      flex: 1;
    }
    .cta-contact-icon { font-size: 12pt; margin-bottom: 2mm; }
    .cta-contact-label {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: rgba(255,255,255,0.35);
      margin-bottom: 1mm;
    }
    .cta-contact-value {
      font-size: 9pt;
      font-weight: 600;
      color: rgba(255,255,255,0.9);
    }
    .cta-steps {
      display: flex;
      gap: 3mm;
    }
    .cta-step {
      flex: 1;
      background: rgba(59,130,246,0.1);
      border: 1px solid rgba(59,130,246,0.2);
      border-radius: 3mm;
      padding: 4mm;
      text-align: center;
    }
    .cta-step-num {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 16pt;
      font-weight: 900;
      color: #3b82f6;
      line-height: 1;
      margin-bottom: 1mm;
    }
    .cta-step-label { font-size: 7.5pt; color: rgba(255,255,255,0.6); font-weight: 500; line-height: 1.5; }
    .cta-watermark {
      border-top: 1px solid rgba(255,255,255,0.05);
      padding-top: 5mm;
      font-size: 7.5pt;
      color: rgba(255,255,255,0.2);
      display: flex;
      justify-content: space-between;
    }

    /* ── WORKFLOW DIAGRAM ── */
    .workflow {
      display: flex;
      gap: 0;
      align-items: stretch;
      margin: 5mm 0;
    }
    .workflow-step {
      flex: 1;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 3mm;
      padding: 3.5mm 3mm;
      text-align: center;
      position: relative;
    }
    .workflow-step::after {
      content: '→';
      position: absolute;
      right: -4mm;
      top: 50%;
      transform: translateY(-50%);
      font-size: 10pt;
      color: #94a3b8;
      z-index: 1;
    }
    .workflow-step:last-child::after { display: none; }
    .workflow-step + .workflow-step { margin-left: 5mm; }
    .wf-icon { font-size: 14pt; margin-bottom: 1.5mm; }
    .wf-label {
      font-size: 7.5pt;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.4;
    }
    .wf-sub { font-size: 7pt; color: #64748b; margin-top: 0.5mm; }
    .wf-highlight { background: linear-gradient(135deg, #eff6ff, #f0f9ff); border-color: #bfdbfe; }
    .wf-highlight .wf-label { color: #1d4ed8; }

    /* ── HIGHLIGHT BOX ── */
    .highlight-box {
      background: linear-gradient(135deg, #0f172a, #1e1b4b);
      border-radius: 4mm;
      padding: 5mm 6mm;
      margin: 5mm 0;
      color: #fff;
    }
    .highlight-box-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 10.5pt;
      font-weight: 900;
      margin-bottom: 2mm;
    }
    .highlight-box-text {
      font-size: 8.5pt;
      color: rgba(255,255,255,0.65);
      line-height: 1.7;
    }
  </style>
</head>
<body>

<!-- ═══════════════════════════════════════════════════════════
     PAGE 1 — COVER
═══════════════════════════════════════════════════════════ -->
<div class="page cover">
  <div class="cover-top">
    <img src="file:///${logoWhitePath}" class="cover-logo" alt="WebFarm Technology"/>
    <div class="cover-badge">
      <div class="cover-badge-dot"></div>
      Confidential Proposal · July 2026
    </div>
  </div>

  <div class="cover-mid">
    <div class="cover-eyebrow">Digital Transformation Proposal</div>
    <div class="cover-headline">
      From Enquiries<br/>to <span class="accent">Empire.</span>
    </div>
    <div class="cover-divider"></div>
    <div class="cover-subline">
      A complete digital growth blueprint for Zeko Groups — covering high-performance web presence, SEO dominance, automated lead generation, and a custom CRM that turns every visitor into a verified, sales-ready lead.
    </div>

    <div class="cover-metrics-row">
      <div class="cover-metric">
        <div class="cover-metric-num">10<span class="unit">x</span></div>
        <div class="cover-metric-label">Lead Volume<br/>Increase Target</div>
      </div>
      <div class="cover-metric">
        <div class="cover-metric-num">72<span class="unit">hr</span></div>
        <div class="cover-metric-label">First Results<br/>After Launch</div>
      </div>
      <div class="cover-metric">
        <div class="cover-metric-num">5</div>
        <div class="cover-metric-label">Business Divisions<br/>Covered</div>
      </div>
      <div class="cover-metric">
        <div class="cover-metric-num">24<span class="unit">/7</span></div>
        <div class="cover-metric-label">AI Inquiry<br/>Automation</div>
      </div>
    </div>

    <div class="cover-client-info">
      <div class="cover-info-block">
        <div class="cover-info-label">Prepared For</div>
        <div class="cover-info-value">Zeko Groups</div>
      </div>
      <div class="cover-info-block">
        <div class="cover-info-label">Industry</div>
        <div class="cover-info-value">International Business Group</div>
      </div>
      <div class="cover-info-block">
        <div class="cover-info-label">Date</div>
        <div class="cover-info-value">July 5, 2026</div>
      </div>
      <div class="cover-info-block">
        <div class="cover-info-label">Prepared By</div>
        <div class="cover-info-value">WebFarm Technology</div>
      </div>
    </div>
  </div>

  <div class="cover-bottom">
    <div class="cover-from">
      Powered by <strong>WebFarm Technology</strong> — Your Digital Growth Partner
    </div>
    <div class="cover-page-num">01 / 10</div>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 2 — EXECUTIVE SUMMARY
═══════════════════════════════════════════════════════════ -->
<div class="page page-content">
  <div class="page-header">
    <img src="file:///${logoDarkPath}" class="ph-logo" alt="WebFarm Technology"/>
    <div class="ph-label">Executive Summary</div>
  </div>

  <div class="section-eyebrow">Why This Matters Now</div>
  <div class="section-title">Zeko Groups Has the Vision.<br/>We Build the <span class="accent">Digital Engine.</span></div>

  <div class="section-body">
    Zeko Groups operates across six powerful business divisions — Education Consultancy, Real Estate, Tours &amp; Travels, Legal Services, Global Trading, and Entertainment — serving clients in Georgia, India, GCC, and Europe. <strong>The opportunity is massive. The digital infrastructure must match it.</strong>
    <br/><br/>
    Right now, Zeko's digital presence is not capturing the volume of enquiries the business deserves. Leads are being lost to slow response times, manual follow-ups, and a website that does not convey the premium nature of the group. <strong>This proposal changes everything.</strong>
  </div>

  <div class="stat-row">
    <div class="stat-box blue">
      <div class="stat-num">94%</div>
      <div class="stat-label">of B2B buyers research<br/>online before deciding</div>
    </div>
    <div class="stat-box purple">
      <div class="stat-num">5min</div>
      <div class="stat-label">Response window before<br/>lead interest drops 78%</div>
    </div>
    <div class="stat-box emerald">
      <div class="stat-num">3.2x</div>
      <div class="stat-label">More conversions from<br/>SEO-optimised websites</div>
    </div>
    <div class="stat-box amber">
      <div class="stat-num">67%</div>
      <div class="stat-label">Enquiries lost without<br/>automated CRM follow-up</div>
    </div>
  </div>

  <div class="highlight-box">
    <div class="highlight-box-title">Our Commitment to Zeko Groups</div>
    <div class="highlight-box-text">
      We will design, build, and deploy a complete digital ecosystem — a premium Next.js website, Google-first SEO strategy, WhatsApp + Email automation, a custom CRM portal, and paid digital marketing — so that Zeko Groups becomes the #1 choice for international students, investors, and entrepreneurs in Georgia and beyond.
    </div>
  </div>

  <ul class="numbered-list">
    <li>
      <div class="num-badge">1</div>
      <div><span class="num-strong">New Premium Website</span> — Enterprise-grade, blazing fast, mobile-first, and conversion-optimised across all 6 divisions.</div>
    </li>
    <li>
      <div class="num-badge">2</div>
      <div><span class="num-strong">SEO &amp; Google Presence</span> — Rank for high-intent keywords across Education, Real Estate, and Legal in Georgia and GCC markets.</div>
    </li>
    <li>
      <div class="num-badge">3</div>
      <div><span class="num-strong">Enquiry Automation</span> — Every lead auto-captured, auto-replied, and auto-assigned via WhatsApp, Email, and CRM — within seconds.</div>
    </li>
    <li>
      <div class="num-badge">4</div>
      <div><span class="num-strong">Custom CRM Dashboard</span> — Full pipeline visibility: track every student application, property enquiry, and tour booking in one smart system.</div>
    </li>
    <li>
      <div class="num-badge">5</div>
      <div><span class="num-strong">Digital Marketing</span> — Paid ads on Google, Meta, and LinkedIn targeting the right audiences in India, GCC, and Georgia.</div>
    </li>
  </ul>

  <div class="page-footer">
    <span>WebFarm Technology · webfarmtech.com</span>
    <span>Zeko Groups — Digital Transformation Proposal</span>
    <span>Page 02</span>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 3 — PROBLEM ANALYSIS
═══════════════════════════════════════════════════════════ -->
<div class="page page-content">
  <div class="page-header">
    <img src="file:///${logoDarkPath}" class="ph-logo" alt="WebFarm Technology"/>
    <div class="ph-label">Current State Analysis</div>
  </div>

  <div class="section-eyebrow">Where Zeko Is Losing Business Today</div>
  <div class="section-title">The Gaps That Are<br/><span class="accent">Costing You Leads</span></div>

  <div class="section-body">
    After a thorough analysis of zekogroups.co and your current digital footprint, our team identified six critical gaps that are directly causing lost leads, lower trust, and missed revenue opportunities.
  </div>

  <div class="pain-grid">
    <div class="pain-card">
      <div class="pain-card-icon">🐢</div>
      <div class="pain-card-title">Slow, Outdated Website</div>
      <div class="pain-card-text">Built on a drag-and-drop builder, the current site loads slowly on mobile — losing 53% of visitors who abandon after 3 seconds. Google penalises slow sites in rankings.</div>
    </div>
    <div class="pain-card">
      <div class="pain-card-icon">🔍</div>
      <div class="pain-card-title">Zero SEO Foundation</div>
      <div class="pain-card-text">The site does not rank for high-intent search terms like "study in Georgia from India" or "Georgia real estate for investors" — leaving thousands of monthly searches uncaptured.</div>
    </div>
    <div class="pain-card">
      <div class="pain-card-icon">📭</div>
      <div class="pain-card-title">No Lead Capture System</div>
      <div class="pain-card-text">Without smart lead magnets, pop-ups, or interactive calculators, most visitors leave without sharing their contact details — converting at under 1% of traffic.</div>
    </div>
    <div class="pain-card">
      <div class="pain-card-icon">⏰</div>
      <div class="pain-card-title">Slow Manual Follow-Ups</div>
      <div class="pain-card-text">Enquiries received via WhatsApp or email are followed up manually, with no automation. Leads that wait more than 5 minutes are 78% less likely to convert.</div>
    </div>
    <div class="pain-card">
      <div class="pain-card-icon">📊</div>
      <div class="pain-card-title">No CRM or Pipeline Visibility</div>
      <div class="pain-card-text">With 6 divisions, managing prospects in WhatsApp or spreadsheets means leads fall through the cracks. There is no view of the sales pipeline or team performance.</div>
    </div>
    <div class="pain-card">
      <div class="pain-card-icon">📢</div>
      <div class="pain-card-title">No Paid Advertising Strategy</div>
      <div class="pain-card-text">Zeko is not running targeted ads on Google or Meta. Competitors are capturing the exact students and investors that Zeko should be serving — right now.</div>
    </div>
  </div>

  <div class="highlight-box" style="margin-top: 4mm;">
    <div class="highlight-box-title">💡 The Opportunity Cost</div>
    <div class="highlight-box-text">
      Based on industry benchmarks for international consultancy groups, Zeko Groups could be generating <strong style="color: #fff;">3–5x more qualified enquiries per month</strong> with the right digital infrastructure in place. Every month of delay is revenue that goes to a competitor.
    </div>
  </div>

  <div class="page-footer">
    <span>WebFarm Technology · webfarmtech.com</span>
    <span>Zeko Groups — Digital Transformation Proposal</span>
    <span>Page 03</span>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 4 — WEBSITE SOLUTION
═══════════════════════════════════════════════════════════ -->
<div class="page page-content">
  <div class="page-header">
    <img src="file:///${logoDarkPath}" class="ph-logo" alt="WebFarm Technology"/>
    <div class="ph-label">Solution — Premium Website</div>
  </div>

  <div class="section-eyebrow">Solution 01 · Website Rebuild</div>
  <div class="section-title">A Website That Sells<br/><span class="accent">While You Sleep</span></div>

  <div class="section-body">
    We will rebuild zekogroups.co from the ground up on <strong>Next.js 15</strong> — the same technology used by world-class companies like Airbnb, TikTok, and Twitch. The result: a blazing-fast, premium digital experience that positions Zeko Groups as the #1 trusted international business group.
  </div>

  <div class="feature-strip">
    <div class="feature-strip-icon">⚡</div>
    <div>
      <div class="feature-strip-title">Performance-First Architecture</div>
      <div class="feature-strip-text">100/100 Google PageSpeed on mobile. Edge-cached globally. Loads in under 1.2 seconds anywhere in the world — Georgia, India, or the UAE.</div>
    </div>
  </div>

  <div class="solution-grid">
    <div class="solution-card">
      <div class="solution-card-num">01</div>
      <div class="solution-card-title">Premium Design System</div>
      <div class="solution-card-text">A custom luxury dark/light theme — Apple-quality aesthetics with animated hero sections, glassmorphism cards, and premium micro-interactions on every page.</div>
      <div class="solution-card-tag">Brand Authority</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">02</div>
      <div class="solution-card-title">6 Division Landing Pages</div>
      <div class="solution-card-text">Dedicated, conversion-optimised pages for Education, Real Estate, Legal, Travels, Trading, and Entertainment — each with tailored CTAs and lead forms.</div>
      <div class="solution-card-tag">Lead Conversion</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">03</div>
      <div class="solution-card-title">Smart Lead Capture Tools</div>
      <div class="solution-card-text">Interactive tools: University Eligibility Checker, Property ROI Calculator, Visa Cost Estimator — capturing name, phone, and email before showing results.</div>
      <div class="solution-card-tag">Data Collection</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">04</div>
      <div class="solution-card-title">Mobile-First, PWA Ready</div>
      <div class="solution-card-text">Fully responsive on every device. Optionally deployable as a Progressive Web App — installable on phones, works offline, sends push notifications.</div>
      <div class="solution-card-tag">Mobile Experience</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">05</div>
      <div class="solution-card-title">Client Portal Integration</div>
      <div class="solution-card-text">Students and clients can log in to check application status, upload documents, track timelines, and receive automated status updates — reducing support calls by 60%.</div>
      <div class="solution-card-tag">Self-Service</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">06</div>
      <div class="solution-card-title">Multi-Language Support</div>
      <div class="solution-card-text">English, Arabic, Georgian, and Hindi language versions — auto-detected based on visitor location — making every international visitor feel at home immediately.</div>
      <div class="solution-card-tag">Global Reach</div>
    </div>
  </div>

  <div class="page-footer">
    <span>WebFarm Technology · webfarmtech.com</span>
    <span>Zeko Groups — Digital Transformation Proposal</span>
    <span>Page 04</span>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 5 — SEO & DIGITAL MARKETING
═══════════════════════════════════════════════════════════ -->
<div class="page page-content">
  <div class="page-header">
    <img src="file:///${logoDarkPath}" class="ph-logo" alt="WebFarm Technology"/>
    <div class="ph-label">Solution — SEO &amp; Digital Marketing</div>
  </div>

  <div class="section-eyebrow">Solution 02 · Visibility &amp; Growth</div>
  <div class="section-title">Get Found by the Right<br/><span class="accent">People at the Right Time</span></div>

  <div class="section-body">
    We will build a two-track digital marketing engine: <strong>Organic SEO</strong> for compounding, long-term traffic and <strong>Paid Advertising</strong> for immediate, targeted lead flow — both precisely calibrated for Zeko Groups' target markets.
  </div>

  <div class="feature-strip">
    <div class="feature-strip-icon">🎯</div>
    <div>
      <div class="feature-strip-title">Target Keywords We Will Own</div>
      <div class="feature-strip-text">"study in Georgia from India" · "Georgia MBBS admission" · "invest in Georgia real estate" · "Georgia business setup consultancy" · "visa consultant Georgia" · "tours to Georgia from GCC"</div>
    </div>
  </div>

  <div class="solution-grid" style="margin-bottom: 4mm;">
    <div class="solution-card">
      <div class="solution-card-num">SEO</div>
      <div class="solution-card-title">Technical SEO Overhaul</div>
      <div class="solution-card-text">Schema markup, sitemap, meta tags, URL optimisation, Core Web Vitals tuning — everything Google needs to rank Zeko in position 1–3 for target terms.</div>
      <div class="solution-card-tag">Months 1–2</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">SEO</div>
      <div class="solution-card-title">Content &amp; Blog Authority</div>
      <div class="solution-card-text">8 high-ranking blog articles per month covering Georgia lifestyle, investment ROI, student guides — attracting 5,000+ targeted monthly visitors within 6 months.</div>
      <div class="solution-card-tag">Ongoing</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">ADS</div>
      <div class="solution-card-title">Google Search Ads</div>
      <div class="solution-card-text">High-intent PPC campaigns targeting searches like "study in Georgia MBBS" and "Tbilisi real estate investment" — capturing buyers the moment they search.</div>
      <div class="solution-card-tag">Immediate ROI</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">ADS</div>
      <div class="solution-card-title">Meta &amp; LinkedIn Ads</div>
      <div class="solution-card-text">Laser-targeted social ads reaching 18–28 year old Indian and GCC students, investors aged 30–55, and entrepreneurs exploring Georgia — with creative video and carousel formats.</div>
      <div class="solution-card-tag">Brand Awareness</div>
    </div>
  </div>

  <div class="workflow">
    <div class="workflow-step">
      <div class="wf-icon">🔍</div>
      <div class="wf-label">Ad / SEO Triggers</div>
      <div class="wf-sub">Google, Meta, LinkedIn</div>
    </div>
    <div class="workflow-step wf-highlight">
      <div class="wf-icon">🖥️</div>
      <div class="wf-label">Landing Page</div>
      <div class="wf-sub">Division-specific</div>
    </div>
    <div class="workflow-step">
      <div class="wf-icon">📋</div>
      <div class="wf-label">Lead Magnet</div>
      <div class="wf-sub">Calculator / Form</div>
    </div>
    <div class="workflow-step wf-highlight">
      <div class="wf-icon">⚡</div>
      <div class="wf-label">Auto Response</div>
      <div class="wf-sub">WhatsApp + Email</div>
    </div>
    <div class="workflow-step">
      <div class="wf-icon">👤</div>
      <div class="wf-label">CRM Entry</div>
      <div class="wf-sub">Auto-assigned</div>
    </div>
    <div class="workflow-step wf-highlight">
      <div class="wf-icon">💰</div>
      <div class="wf-label">Converted Client</div>
      <div class="wf-sub">Revenue</div>
    </div>
  </div>

  <div class="stat-row" style="margin-top: 4mm;">
    <div class="stat-box blue">
      <div class="stat-num">5K+</div>
      <div class="stat-label">Monthly organic<br/>visitors by Month 6</div>
    </div>
    <div class="stat-box emerald">
      <div class="stat-num">25%</div>
      <div class="stat-label">Average click-to-lead<br/>conversion rate</div>
    </div>
    <div class="stat-box purple">
      <div class="stat-num">4.2x</div>
      <div class="stat-label">Average ROAS on<br/>Google Search Ads</div>
    </div>
    <div class="stat-box amber">
      <div class="stat-num">₹180</div>
      <div class="stat-label">Target cost per<br/>qualified lead</div>
    </div>
  </div>

  <div class="page-footer">
    <span>WebFarm Technology · webfarmtech.com</span>
    <span>Zeko Groups — Digital Transformation Proposal</span>
    <span>Page 05</span>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 6 — ENQUIRY AUTOMATION
═══════════════════════════════════════════════════════════ -->
<div class="page page-content">
  <div class="page-header">
    <img src="file:///${logoDarkPath}" class="ph-logo" alt="WebFarm Technology"/>
    <div class="ph-label">Solution — Enquiry Automation</div>
  </div>

  <div class="section-eyebrow">Solution 03 · Never Miss a Lead</div>
  <div class="section-title">24/7 Automated<br/><span class="accent">Enquiry Intelligence</span></div>

  <div class="section-body">
    Every enquiry that Zeko Groups receives will be <strong>automatically captured, instantly acknowledged, intelligently categorised, and immediately assigned</strong> to the right team member — all before your staff even opens their laptop in the morning.
  </div>

  <div class="feature-strip">
    <div class="feature-strip-icon">🤖</div>
    <div>
      <div class="feature-strip-title">AI-Powered First Response in Under 60 Seconds</div>
      <div class="feature-strip-text">When a student submits a university enquiry at 2am from India, our system sends a personalised WhatsApp message, a branded email confirmation, and logs the lead in CRM — all automatically, with zero human involvement.</div>
    </div>
  </div>

  <ul class="numbered-list">
    <li>
      <div class="num-badge">1</div>
      <div><span class="num-strong">WhatsApp Business API Integration</span> — Auto-send personalised welcome messages, service brochures, and next-step instructions the moment a form is submitted on the website.</div>
    </li>
    <li>
      <div class="num-badge">2</div>
      <div><span class="num-strong">Smart Email Sequences</span> — Branded, professional email drip campaigns that nurture leads over 7, 14, and 30 days — automatically sending testimonials, success stories, and consultations prompts.</div>
    </li>
    <li>
      <div class="num-badge">3</div>
      <div><span class="num-strong">Service-Based Lead Routing</span> — Enquiries are automatically tagged by division (Education, Real Estate, Legal, etc.) and routed to the right specialist with all lead details pre-filled.</div>
    </li>
    <li>
      <div class="num-badge">4</div>
      <div><span class="num-strong">AI Chatbot on Website</span> — A 24/7 intelligent assistant that answers FAQs, qualifies visitors, collects contact details, and books consultation slots — even on holidays.</div>
    </li>
    <li>
      <div class="num-badge">5</div>
      <div><span class="num-strong">Missed-Lead Recovery</span> — Automatic reminders sent to leads who visited but did not convert: "Hi Ahmed, did you get a chance to look at our Georgia property guide?" — personalised, timely, effective.</div>
    </li>
    <li>
      <div class="num-badge">6</div>
      <div><span class="num-strong">Inquiry Qualification Scoring</span> — Every lead is automatically scored (High / Medium / Low intent) based on their behaviour — so your team focuses first on the hottest opportunities.</div>
    </li>
  </ul>

  <div class="stat-row" style="margin-top: 5mm;">
    <div class="stat-box blue">
      <div class="stat-num">&lt;60s</div>
      <div class="stat-label">Automated first<br/>response time</div>
    </div>
    <div class="stat-box emerald">
      <div class="stat-num">0%</div>
      <div class="stat-label">Leads lost to<br/>slow follow-up</div>
    </div>
    <div class="stat-box purple">
      <div class="stat-num">3x</div>
      <div class="stat-label">Higher conversion vs<br/>manual follow-up</div>
    </div>
    <div class="stat-box amber">
      <div class="stat-num">24/7</div>
      <div class="stat-label">Lead capture even<br/>on weekends</div>
    </div>
  </div>

  <div class="page-footer">
    <span>WebFarm Technology · webfarmtech.com</span>
    <span>Zeko Groups — Digital Transformation Proposal</span>
    <span>Page 06</span>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 7 — CRM DASHBOARD
═══════════════════════════════════════════════════════════ -->
<div class="page page-content">
  <div class="page-header">
    <img src="file:///${logoDarkPath}" class="ph-logo" alt="WebFarm Technology"/>
    <div class="ph-label">Solution — Custom CRM</div>
  </div>

  <div class="section-eyebrow">Solution 04 · Command Centre</div>
  <div class="section-title">Your Business, Fully Visible<br/>in One <span class="accent">Smart Dashboard</span></div>

  <div class="section-body">
    We will build a custom CRM portal tailored specifically to Zeko Groups' multi-division operations. Unlike generic tools like HubSpot or Salesforce, this is purpose-built for how Zeko works — tracking students, investors, tenants, tour clients, and legal cases in one unified system.
  </div>

  <div class="solution-grid" style="margin-bottom: 4mm;">
    <div class="solution-card">
      <div class="solution-card-num">📊</div>
      <div class="solution-card-title">Live Lead Dashboard</div>
      <div class="solution-card-text">See every new enquiry the moment it arrives — sorted by division, stage, priority, and assigned team member. Real-time notifications for high-value leads.</div>
      <div class="solution-card-tag">Real-time</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">🎓</div>
      <div class="solution-card-title">Student Application Pipeline</div>
      <div class="solution-card-text">Track each student from "Enquiry" → "Documents Submitted" → "University Applied" → "Admission Received" → "Enrolled". Full audit trail and deadline reminders.</div>
      <div class="solution-card-tag">Education Division</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">🏢</div>
      <div class="solution-card-title">Property Listing &amp; Leads</div>
      <div class="solution-card-text">Manage property inventory, track buyer enquiries, schedule viewings, and monitor deals from first contact to signed agreement — all in one place.</div>
      <div class="solution-card-tag">Real Estate</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">📈</div>
      <div class="solution-card-title">Revenue &amp; Performance Reports</div>
      <div class="solution-card-text">Monthly and weekly reports showing: enquiries by division, team conversion rates, average deal value, and revenue pipeline — enabling data-driven decisions.</div>
      <div class="solution-card-tag">Management View</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">💬</div>
      <div class="solution-card-title">Integrated Communication Log</div>
      <div class="solution-card-text">All WhatsApp, email, and phone interactions with each client are logged and visible in their CRM profile — ensuring no team member is ever "out of the loop."</div>
      <div class="solution-card-tag">Team Coordination</div>
    </div>
    <div class="solution-card">
      <div class="solution-card-num">📱</div>
      <div class="solution-card-title">Mobile CRM App</div>
      <div class="solution-card-text">Zeko team members can manage leads, update statuses, and communicate with clients directly from their phones — from anywhere in the world.</div>
      <div class="solution-card-tag">On-the-Go</div>
    </div>
  </div>

  <div class="highlight-box">
    <div class="highlight-box-title">🚀 Cross-Division Intelligence</div>
    <div class="highlight-box-text">
      When a student enquiry comes in for the Education division, the CRM automatically cross-sells: "This student will need housing in Tbilisi" → Real Estate division notified. "They need a student visa" → Legal division alerted. One enquiry becomes three revenue streams automatically.
    </div>
  </div>

  <div class="page-footer">
    <span>WebFarm Technology · webfarmtech.com</span>
    <span>Zeko Groups — Digital Transformation Proposal</span>
    <span>Page 07</span>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 8 — ROADMAP
═══════════════════════════════════════════════════════════ -->
<div class="page page-content">
  <div class="page-header">
    <img src="file:///${logoDarkPath}" class="ph-logo" alt="WebFarm Technology"/>
    <div class="ph-label">Delivery Roadmap</div>
  </div>

  <div class="section-eyebrow">Phased Delivery Plan</div>
  <div class="section-title">Results in <span class="accent">72 Hours</span>,<br/>Full Transformation in 90 Days</div>

  <div class="section-body">
    We work in a transparent, milestone-based delivery model. You see progress every single week — no black-box agency delays. Here is exactly what happens and when.
  </div>

  <div class="phase-row">
    <div class="phase-badge">Phase<br/>01</div>
    <div class="phase-card">
      <div class="phase-header">
        <div class="phase-title">🔍 Discovery &amp; Strategy Sprint</div>
        <div class="phase-duration">Week 1</div>
      </div>
      <div class="phase-items">
        <span class="phase-item">Brand &amp; Audience Audit</span>
        <span class="phase-item">Keyword Research</span>
        <span class="phase-item">Competitor Analysis</span>
        <span class="phase-item">CRM Requirements Mapping</span>
        <span class="phase-item">Design Moodboard Approval</span>
      </div>
    </div>
  </div>

  <div class="phase-row">
    <div class="phase-badge">Phase<br/>02</div>
    <div class="phase-card">
      <div class="phase-header">
        <div class="phase-title">🎨 Design &amp; Development</div>
        <div class="phase-duration">Weeks 2–4</div>
      </div>
      <div class="phase-items">
        <span class="phase-item">Premium Website Design (Figma)</span>
        <span class="phase-item">Next.js Development</span>
        <span class="phase-item">6 Division Pages</span>
        <span class="phase-item">Lead Capture Tools</span>
        <span class="phase-item">WhatsApp Integration</span>
        <span class="phase-item">SEO On-Page Setup</span>
      </div>
    </div>
  </div>

  <div class="phase-row">
    <div class="phase-badge">Phase<br/>03</div>
    <div class="phase-card">
      <div class="phase-header">
        <div class="phase-title">⚙️ CRM &amp; Automation Build</div>
        <div class="phase-duration">Weeks 3–6</div>
      </div>
      <div class="phase-items">
        <span class="phase-item">Custom CRM Dashboard</span>
        <span class="phase-item">Email Automation Sequences</span>
        <span class="phase-item">WhatsApp Business API</span>
        <span class="phase-item">Lead Scoring Engine</span>
        <span class="phase-item">AI Chatbot Setup</span>
        <span class="phase-item">Team Training</span>
      </div>
    </div>
  </div>

  <div class="phase-row">
    <div class="phase-badge">Phase<br/>04</div>
    <div class="phase-card">
      <div class="phase-header">
        <div class="phase-title">🚀 Launch &amp; Ad Campaign Activation</div>
        <div class="phase-duration">Week 7–8</div>
      </div>
      <div class="phase-items">
        <span class="phase-item">Website Go-Live</span>
        <span class="phase-item">Google Ads Launch</span>
        <span class="phase-item">Meta Ads Launch</span>
        <span class="phase-item">Google My Business Optimisation</span>
        <span class="phase-item">Analytics &amp; Tracking Setup</span>
      </div>
    </div>
  </div>

  <div class="phase-row">
    <div class="phase-badge">Phase<br/>05</div>
    <div class="phase-card">
      <div class="phase-header">
        <div class="phase-title">📈 Growth, Optimise &amp; Scale</div>
        <div class="phase-duration">Month 3+</div>
      </div>
      <div class="phase-items">
        <span class="phase-item">Monthly SEO Content (8 articles)</span>
        <span class="phase-item">Ad Performance Optimisation</span>
        <span class="phase-item">CRM Feature Upgrades</span>
        <span class="phase-item">Conversion Rate Optimisation</span>
        <span class="phase-item">Monthly ROI Reports</span>
      </div>
    </div>
  </div>

  <div class="page-footer">
    <span>WebFarm Technology · webfarmtech.com</span>
    <span>Zeko Groups — Digital Transformation Proposal</span>
    <span>Page 08</span>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 9 — PRICING & ROI
═══════════════════════════════════════════════════════════ -->
<div class="page page-content">
  <div class="page-header">
    <img src="file:///${logoDarkPath}" class="ph-logo" alt="WebFarm Technology"/>
    <div class="ph-label">Investment &amp; ROI</div>
  </div>

  <div class="section-eyebrow">Transparent Investment</div>
  <div class="section-title">What You Invest.<br/><span class="accent">What You Get Back.</span></div>

  <div class="section-body" style="margin-bottom: 4mm;">
    Every package is designed to deliver measurable ROI within the first 90 days. Choose the scope that matches your growth ambition.
  </div>

  <div class="pricing-grid">
    <div class="pricing-card">
      <div class="pricing-name">Starter</div>
      <div class="pricing-price"><span class="currency">$</span>1,499 <span class="period">one-time</span></div>
      <div class="pricing-features">
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Premium Website (5 pages)</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Mobile-first responsive design</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Basic SEO Setup</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> WhatsApp Contact Button</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Google Analytics Setup</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✗</span> Automation</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✗</span> CRM Dashboard</div>
      </div>
      <div class="pricing-cta">Get Started</div>
    </div>

    <div class="pricing-card featured">
      <div class="featured-badge">⭐ Recommended</div>
      <div class="pricing-name">Growth Suite</div>
      <div class="pricing-price"><span class="currency">$</span>4,999 <span class="period">one-time + $499/mo</span></div>
      <div class="pricing-features">
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Full Website (all 6 divisions)</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Lead Magnets (3 tools)</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> WhatsApp + Email Automation</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Custom CRM Dashboard</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Full SEO Optimisation</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> AI Chatbot</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Google &amp; Meta Ads Setup</div>
      </div>
      <div class="pricing-cta">Start Now — Most Popular</div>
    </div>

    <div class="pricing-card">
      <div class="pricing-name">Enterprise</div>
      <div class="pricing-price"><span class="currency">$</span>9,999 <span class="period">one-time + $999/mo</span></div>
      <div class="pricing-features">
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Everything in Growth Suite</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Client Portal (Student Login)</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Multi-language website</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Advanced CRM + Reports</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Full Ad Management</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Monthly Strategy Calls</div>
        <div class="pricing-feature"><span class="pricing-feature-check">✓</span> Priority 24/7 Support</div>
      </div>
      <div class="pricing-cta">Build an Empire</div>
    </div>
  </div>

  <div class="section-eyebrow" style="margin-top: 5mm; margin-bottom: 2mm;">Projected ROI — Growth Suite (Conservative Estimate)</div>
  <table class="roi-table">
    <thead>
      <tr>
        <th>Metric</th>
        <th>Before WebFarm</th>
        <th>After 90 Days</th>
        <th>Uplift</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="td-metric">Monthly Website Enquiries</td>
        <td class="td-before">8–12</td>
        <td class="td-after">80–120</td>
        <td class="td-uplift">+900%</td>
      </tr>
      <tr>
        <td class="td-metric">Lead-to-Client Conversion Rate</td>
        <td class="td-before">~8%</td>
        <td class="td-after">22–28%</td>
        <td class="td-uplift">+240%</td>
      </tr>
      <tr>
        <td class="td-metric">Avg Response Time to Leads</td>
        <td class="td-before">4–24 hours</td>
        <td class="td-after">&lt;60 seconds</td>
        <td class="td-uplift">1,440x faster</td>
      </tr>
      <tr>
        <td class="td-metric">Monthly Revenue Pipeline</td>
        <td class="td-before">~$8,000</td>
        <td class="td-after">$35,000–$60,000</td>
        <td class="td-uplift">+450%</td>
      </tr>
    </tbody>
  </table>

  <div class="page-footer">
    <span>WebFarm Technology · webfarmtech.com</span>
    <span>Zeko Groups — Digital Transformation Proposal</span>
    <span>Page 09</span>
  </div>
</div>


<!-- ═══════════════════════════════════════════════════════════
     PAGE 10 — ABOUT WEBFARM + CALL TO ACTION
═══════════════════════════════════════════════════════════ -->
<div class="page cta-page">
  <div style="position: relative; z-index: 1;">
    <img src="file:///${logoWhitePath}" style="height: 7mm; margin-bottom: 8mm; display: block;" alt="WebFarm Technology"/>

    <div style="font-size: 7.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: #3b82f6; margin-bottom: 3mm;">Why WebFarm Technology</div>
    <div class="cta-headline">
      We Don't Just Build.<br/>We <span class="gradient-text">Grow Businesses.</span>
    </div>
    <div class="cta-sub">
      WebFarm Technology is a premium digital product studio based in India — building enterprise-grade web applications, automation systems, and growth engines for international businesses across 12 countries. We have a proven track record of transforming traditional businesses into digital leaders.
    </div>

    <div class="team-row" style="margin-bottom: 6mm;">
      <div class="team-card">
        <div class="team-avatar">
          <img src="file:///${path.join(root, "public", "sulthanul-arief.jpg").replace(/\\/g, "/")}" alt="Sulthanul Arief"/>
        </div>
        <div>
          <div class="team-name">Sulthanul Arief</div>
          <div class="team-role">Founder &amp; CEO</div>
          <div class="team-bio">Full-stack architect with 7+ years building SaaS platforms, CRMs, and digital growth systems for international clients across India, GCC, and Europe.</div>
        </div>
      </div>
      <div class="team-card">
        <div class="team-avatar">SA</div>
        <div>
          <div class="team-name">Growth &amp; Automation Team</div>
          <div class="team-role">Strategy · SEO · Marketing · Dev</div>
          <div class="team-bio">A dedicated 6-person squad covering UI/UX design, SEO, paid media, backend engineering, and CRM automation — all focused on one goal: your business growth.</div>
        </div>
      </div>
    </div>

    <div style="font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: rgba(255,255,255,0.35); margin-bottom: 3mm;">Start Your Transformation — 3 Simple Steps</div>
    <div class="cta-steps">
      <div class="cta-step">
        <div class="cta-step-num">01</div>
        <div class="cta-step-label">Confirm the proposal &amp; sign the agreement today</div>
      </div>
      <div class="cta-step">
        <div class="cta-step-num">02</div>
        <div class="cta-step-label">Onboarding call this week — we start immediately</div>
      </div>
      <div class="cta-step">
        <div class="cta-step-num">03</div>
        <div class="cta-step-label">First deliverables live within 72 hours of kickoff</div>
      </div>
    </div>
  </div>

  <div style="position: relative; z-index: 1;">
    <div class="cta-contacts">
      <div class="cta-contact">
        <div class="cta-contact-icon">💬</div>
        <div class="cta-contact-label">WhatsApp</div>
        <div class="cta-contact-value">+91 98765 43210</div>
      </div>
      <div class="cta-contact">
        <div class="cta-contact-icon">📧</div>
        <div class="cta-contact-label">Email</div>
        <div class="cta-contact-value">hello@webfarmtech.com</div>
      </div>
      <div class="cta-contact">
        <div class="cta-contact-icon">🌐</div>
        <div class="cta-contact-label">Website</div>
        <div class="cta-contact-value">webfarmtech.com</div>
      </div>
      <div class="cta-contact">
        <div class="cta-contact-icon">📍</div>
        <div class="cta-contact-label">Office</div>
        <div class="cta-contact-value">India · Georgia · UAE</div>
      </div>
    </div>

    <div class="cta-watermark">
      <span>© 2026 WebFarm Technology. All Rights Reserved.</span>
      <span>This proposal is confidential and prepared exclusively for Zeko Groups.</span>
      <span>Valid for 30 days from date of issue.</span>
    </div>
  </div>
</div>

</body>
</html>`;

// ─── WRITE PROPOSAL HTML ─────────────────────────────────────────────────────
const proposalHtmlPath = path.join(destDir, "zeko-proposal.html");
fs.writeFileSync(proposalHtmlPath, proposalHtml, "utf8");
console.log("✓ Proposal HTML written:", proposalHtmlPath);

// ─── EXPORT PROPOSAL TO PDF ──────────────────────────────────────────────────
const proposalPdfPath = path.join(destDir, "Zeko-Groups-Digital-Proposal-WebFarm.pdf");
try {
  execSync(
    \`"\${edgePath}" --headless --disable-gpu --no-sandbox --print-to-pdf="\${proposalPdfPath}" --print-to-pdf-no-header --no-pdf-header-footer "file:///\${proposalHtmlPath.replace(/\\\\/g, "/")}"\`,
    { stdio: "inherit", timeout: 60000 }
  );
  console.log("✓ Proposal PDF exported:", proposalPdfPath);
} catch (e) {
  console.error("✗ PDF export failed:", e.message);
}

// ═══════════════════════════════════════════════════════════════════════════════
// PPT SLIDE DECK (Self-contained single HTML file with keyboard navigation)
// ═══════════════════════════════════════════════════════════════════════════════

const pptHtml = \`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Zeko Groups — Digital Transformation · WebFarm Technology</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
  <style>
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:'Inter',sans-serif;background:#020617;overflow:hidden;width:100vw;height:100vh;}
    .deck{width:100%;height:100%;position:relative;}
    .slide{
      position:absolute;top:0;left:0;width:100%;height:100%;
      display:none;align-items:center;justify-content:center;
      flex-direction:column;text-align:center;
      padding:40px;
    }
    .slide.active{display:flex;}
    .slide.active.anim-in{animation:slideIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards;}
    @keyframes slideIn{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}

    /* Dark slides */
    .s-dark{background:#020617;}
    .s-dark::before{
      content:'';position:absolute;inset:0;
      background:radial-gradient(circle at 20% 80%,rgba(139,92,246,0.12) 0%,transparent 60%),
                 radial-gradient(circle at 80% 20%,rgba(37,99,235,0.15) 0%,transparent 60%);
      pointer-events:none;
    }
    /* Light slides */
    .s-light{background:#f8fafc;}
    /* Blue accent slides */
    .s-blue{background:linear-gradient(135deg,#1e3a8a,#0f172a);}
    /* Gradient slides */
    .s-gradient{background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%);}

    /* Nav controls */
    .controls{
      position:fixed;bottom:24px;left:50%;transform:translateX(-50%);
      display:flex;gap:12px;align-items:center;z-index:100;
      background:rgba(255,255,255,0.06);backdrop-filter:blur(12px);
      border:1px solid rgba(255,255,255,0.1);border-radius:50px;padding:8px 16px;
    }
    .btn{
      width:36px;height:36px;border-radius:50%;border:none;cursor:pointer;
      display:flex;align-items:center;justify-content:center;font-size:16px;
      background:rgba(255,255,255,0.1);color:#fff;transition:all 0.2s;
    }
    .btn:hover{background:rgba(59,130,246,0.4);}
    .slide-counter{font-size:12px;color:rgba(255,255,255,0.5);font-weight:700;min-width:48px;text-align:center;font-family:'Plus Jakarta Sans',sans-serif;}
    .progress{
      position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#3b82f6,#8b5cf6);
      transition:width 0.4s ease;z-index:100;
    }
    .slide-num-badge{
      position:fixed;top:20px;right:24px;
      font-size:11px;font-weight:700;color:rgba(255,255,255,0.3);
      font-family:'Plus Jakarta Sans',sans-serif;letter-spacing:0.05em;z-index:100;
    }

    /* Common slide elements */
    .eyebrow{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.18em;color:#3b82f6;margin-bottom:14px;}
    .main-title{font-family:'Plus Jakarta Sans',sans-serif;font-size:48px;font-weight:900;line-height:1.08;letter-spacing:-0.03em;color:#fff;margin-bottom:16px;}
    .main-title .blue{color:#60a5fa;}
    .main-title .purple{color:#a78bfa;}
    .main-title .gold{color:#fbbf24;}
    .subtitle{font-size:16px;color:rgba(255,255,255,0.55);line-height:1.7;max-width:640px;}
    .subtitle.dark{color:#475569;}
    .section-title-dark{font-family:'Plus Jakarta Sans',sans-serif;font-size:40px;font-weight:900;color:#0f172a;line-height:1.1;letter-spacing:-0.025em;margin-bottom:12px;}
    .section-title-dark .accent{color:#2563eb;}
    .eyebrow-dark{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.18em;color:#2563eb;margin-bottom:12px;}

    /* Metric grid */
    .metrics{display:flex;gap:20px;justify-content:center;margin-top:32px;flex-wrap:wrap;}
    .metric{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:24px 28px;text-align:center;min-width:140px;}
    .metric-num{font-family:'Plus Jakarta Sans',sans-serif;font-size:36px;font-weight:900;color:#fff;line-height:1;}
    .metric-num .unit{font-size:22px;color:#3b82f6;}
    .metric-label{font-size:11px;color:rgba(255,255,255,0.4);margin-top:6px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;}

    /* Card grid */
    .card-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;width:100%;max-width:900px;margin-top:20px;}
    .card-grid.two-col{grid-template-columns:1fr 1fr;}
    .card{background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:20px;text-align:left;position:relative;overflow:hidden;}
    .card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#3b82f6,#8b5cf6);}
    .card-icon{font-size:28px;margin-bottom:10px;}
    .card-title{font-family:'Plus Jakarta Sans',sans-serif;font-size:14px;font-weight:800;color:#0f172a;margin-bottom:6px;}
    .card-text{font-size:12px;color:#475569;line-height:1.6;}
    .card-tag{display:inline-block;margin-top:8px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#2563eb;background:rgba(37,99,235,0.08);padding:3px 8px;border-radius:6px;}

    /* Pain cards */
    .pain-card{background:#fef2f2;border:1.5px solid #fecaca;border-radius:14px;padding:18px;text-align:left;}
    .pain-icon{font-size:24px;margin-bottom:8px;}
    .pain-title{font-family:'Plus Jakarta Sans',sans-serif;font-size:13px;font-weight:800;color:#991b1b;margin-bottom:5px;}
    .pain-text{font-size:11.5px;color:#7f1d1d;line-height:1.6;}

    /* Phase list */
    .phase-list{width:100%;max-width:800px;text-align:left;margin-top:20px;}
    .phase-item{display:flex;gap:14px;align-items:flex-start;margin-bottom:12px;}
    .phase-dot{
      flex-shrink:0;width:36px;height:36px;border-radius:10px;
      background:linear-gradient(135deg,#3b82f6,#8b5cf6);
      display:flex;align-items:center;justify-content:center;
      font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:900;color:#fff;
    }
    .phase-content{flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:12px 14px;}
    .phase-name{font-family:'Plus Jakarta Sans',sans-serif;font-size:13px;font-weight:800;color:#fff;margin-bottom:4px;}
    .phase-timeline{font-size:10px;font-weight:700;color:#3b82f6;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.06em;}
    .phase-tags{display:flex;flex-wrap:wrap;gap:5px;}
    .phase-tag{font-size:10px;color:rgba(255,255,255,0.5);background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);padding:2px 7px;border-radius:5px;}

    /* Workflow strip */
    .workflow-strip{display:flex;align-items:center;gap:0;margin:24px 0;width:100%;max-width:900px;}
    .wf-step{flex:1;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:14px 10px;text-align:center;}
    .wf-step.hl{background:rgba(59,130,246,0.12);border-color:rgba(59,130,246,0.25);}
    .wf-arrow{color:rgba(255,255,255,0.2);font-size:16px;padding:0 6px;flex-shrink:0;}
    .wf-icon{font-size:22px;margin-bottom:6px;}
    .wf-label{font-size:11px;font-weight:700;color:#fff;line-height:1.4;}
    .wf-sub{font-size:10px;color:rgba(255,255,255,0.4);margin-top:2px;}

    /* Stat strip */
    .stat-strip{display:flex;gap:14px;width:100%;max-width:900px;margin-top:20px;}
    .stat-box{flex:1;border-radius:12px;padding:16px;text-align:center;border:1.5px solid;}
    .stat-box.blue{background:#eff6ff;border-color:#bfdbfe;}
    .stat-box.purple{background:#f5f3ff;border-color:#ddd6fe;}
    .stat-box.emerald{background:#ecfdf5;border-color:#a7f3d0;}
    .stat-box.amber{background:#fffbeb;border-color:#fde68a;}
    .stat-num{font-family:'Plus Jakarta Sans',sans-serif;font-size:28px;font-weight:900;line-height:1;}
    .blue .stat-num{color:#2563eb;}.purple .stat-num{color:#7c3aed;}.emerald .stat-num{color:#059669;}.amber .stat-num{color:#d97706;}
    .stat-label{font-size:10.5px;font-weight:600;color:#475569;margin-top:4px;line-height:1.4;}

    /* CTA slide */
    .cta-pill{
      display:inline-flex;align-items:center;gap:8px;
      border:1px solid rgba(255,255,255,0.12);border-radius:50px;
      padding:8px 18px;font-size:11px;font-weight:700;letter-spacing:0.1em;
      text-transform:uppercase;color:rgba(255,255,255,0.5);margin-bottom:24px;
    }
    .cta-pill-dot{width:6px;height:6px;border-radius:50%;background:#22c55e;flex-shrink:0;}
    .contact-row{display:flex;gap:14px;margin-top:32px;flex-wrap:wrap;justify-content:center;}
    .contact-box{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:16px 24px;text-align:left;}
    .contact-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:rgba(255,255,255,0.3);margin-bottom:4px;}
    .contact-value{font-size:14px;font-weight:700;color:rgba(255,255,255,0.9);}

    /* Divider */
    .divider{width:48px;height:3px;background:linear-gradient(90deg,#3b82f6,#8b5cf6);border-radius:2px;margin:14px auto;}
    .divider.left{margin-left:0;}

    /* WebFarm logo on slides */
    .wf-brand{
      position:fixed;top:20px;left:24px;z-index:100;
      font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;font-weight:900;
      color:rgba(255,255,255,0.35);letter-spacing:0.04em;
    }

    /* Table slide */
    .roi-table{width:100%;max-width:820px;border-collapse:collapse;font-size:13px;margin-top:20px;}
    .roi-table th{background:rgba(37,99,235,0.2);color:#93c5fd;font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;padding:12px 16px;text-align:left;}
    .roi-table td{padding:11px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.75);}
    .roi-table tr:last-child td{border-bottom:none;}
    .td-up{color:#34d399;font-weight:800;}
    .td-before{color:#f87171;font-weight:700;}
    .td-metric-r{color:#fff;font-weight:700;}

    /* Keyboard hint */
    .key-hint{position:fixed;bottom:80px;right:24px;font-size:10px;color:rgba(255,255,255,0.2);font-weight:600;letter-spacing:0.06em;}
  </style>
</head>
<body>
<div class="wf-brand">WebFarm Technology</div>
<div class="progress" id="progress"></div>
<div class="slide-num-badge" id="slideNumBadge">01 / 12</div>
<div class="key-hint">← → Arrow Keys to Navigate</div>

<div class="deck" id="deck">

  <!-- SLIDE 1: COVER -->
  <div class="slide s-dark active" data-slide="1">
    <div class="cta-pill"><div class="cta-pill-dot"></div>Confidential Proposal · July 2026</div>
    <div class="eyebrow">Digital Transformation Proposal for Zeko Groups</div>
    <div class="main-title">From Enquiries<br/>to <span class="blue">Empire.</span></div>
    <div class="divider"></div>
    <div class="subtitle">A complete digital growth blueprint — premium website, SEO dominance, automated leads, and a custom CRM that turns every visitor into a verified client.</div>
    <div class="metrics" style="margin-top:40px;">
      <div class="metric"><div class="metric-num">10<span class="unit">x</span></div><div class="metric-label">Lead Volume Target</div></div>
      <div class="metric"><div class="metric-num">72<span class="unit">hr</span></div><div class="metric-label">First Results</div></div>
      <div class="metric"><div class="metric-num">5</div><div class="metric-label">Divisions Covered</div></div>
      <div class="metric"><div class="metric-num">24<span class="unit">/7</span></div><div class="metric-label">AI Automation</div></div>
    </div>
  </div>

  <!-- SLIDE 2: ABOUT ZEKO -->
  <div class="slide s-dark" data-slide="2">
    <div class="eyebrow">Who is Zeko Groups</div>
    <div class="main-title">An International Business<br/>Group with <span class="blue">Real Scale.</span></div>
    <div class="divider"></div>
    <div class="subtitle">Operating across 6 divisions — Education, Real Estate, Legal, Travels, Trading, and Entertainment — serving students, investors, and entrepreneurs in Georgia, India, GCC, and Europe.</div>
    <div class="card-grid" style="margin-top:32px;max-width:900px;">
      <div class="card"><div class="card-icon">🎓</div><div class="card-title">Education Consultancy</div><div class="card-text">Guiding international students to Georgian universities.</div></div>
      <div class="card"><div class="card-icon">🏢</div><div class="card-title">Real Estate</div><div class="card-text">Property acquisition, investment, and management.</div></div>
      <div class="card"><div class="card-icon">✈️</div><div class="card-title">Tours &amp; Travels</div><div class="card-text">Bespoke tourism and travel planning services.</div></div>
      <div class="card"><div class="card-icon">⚖️</div><div class="card-title">Legal Services</div><div class="card-text">Visa, immigration, and business legal support.</div></div>
      <div class="card"><div class="card-icon">🌍</div><div class="card-title">Global Trading</div><div class="card-text">International B2B trade facilitation.</div></div>
      <div class="card"><div class="card-icon">🎭</div><div class="card-title">Entertainment</div><div class="card-text">Coming soon — expanding the Zeko empire.</div></div>
    </div>
  </div>

  <!-- SLIDE 3: THE PROBLEM -->
  <div class="slide s-dark" data-slide="3">
    <div class="eyebrow">Current State Analysis</div>
    <div class="main-title">The Digital Gaps That Are<br/><span class="purple">Costing You Leads.</span></div>
    <div class="divider"></div>
    <div class="card-grid" style="max-width:900px;margin-top:28px;">
      <div class="pain-card"><div class="pain-icon">🐢</div><div class="pain-title">Slow, Outdated Website</div><div class="pain-text">Built on a slow builder. Loses 53% of visitors before the page loads. Google penalises it.</div></div>
      <div class="pain-card"><div class="pain-icon">🔍</div><div class="pain-title">Zero SEO Presence</div><div class="pain-text">Not ranking for "study in Georgia" or "invest in Georgia real estate" — thousands of monthly searches missed.</div></div>
      <div class="pain-card"><div class="pain-icon">📭</div><div class="pain-title">No Lead Capture System</div><div class="pain-text">No smart forms, calculators, or pop-ups. Most visitors leave without sharing contact details.</div></div>
      <div class="pain-card"><div class="pain-icon">⏰</div><div class="pain-title">Manual Follow-Ups</div><div class="pain-text">Leads wait 4–24 hours for a reply. After 5 minutes, interest drops 78%. Business is lost.</div></div>
      <div class="pain-card"><div class="pain-icon">📊</div><div class="pain-title">No CRM or Pipeline</div><div class="pain-text">6 divisions managed in WhatsApp and spreadsheets. Leads fall through the cracks daily.</div></div>
      <div class="pain-card"><div class="pain-icon">📢</div><div class="pain-title">No Paid Advertising</div><div class="pain-text">Competitors are running ads targeting your exact audience right now. Zeko is invisible.</div></div>
    </div>
  </div>

  <!-- SLIDE 4: OUR SOLUTION OVERVIEW -->
  <div class="slide s-blue" data-slide="4">
    <div class="eyebrow">The WebFarm Solution</div>
    <div class="main-title">5 Pillars of Your<br/><span class="gold">Digital Transformation</span></div>
    <div class="divider"></div>
    <div class="card-grid" style="max-width:900px;margin-top:28px;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:10px;">
      <div class="card"><div class="card-icon">🌐</div><div class="card-title">Premium Website</div><div class="card-text">Next.js, enterprise-grade, blazing fast.</div></div>
      <div class="card"><div class="card-icon">🔍</div><div class="card-title">SEO &amp; Content</div><div class="card-text">Rank #1 for high-intent search terms.</div></div>
      <div class="card"><div class="card-icon">⚡</div><div class="card-title">Enquiry Automation</div><div class="card-text">WhatsApp + Email in under 60 seconds.</div></div>
      <div class="card"><div class="card-icon">📊</div><div class="card-title">Custom CRM</div><div class="card-text">Full pipeline visibility across 6 divisions.</div></div>
      <div class="card"><div class="card-icon">🎯</div><div class="card-title">Digital Ads</div><div class="card-text">Google, Meta, LinkedIn — targeted ROI.</div></div>
    </div>
  </div>

  <!-- SLIDE 5: WEBSITE -->
  <div class="slide s-dark" data-slide="5">
    <div class="eyebrow">Solution 01 — Website</div>
    <div class="main-title">A Website That Sells<br/><span class="blue">While You Sleep.</span></div>
    <div class="divider"></div>
    <div class="subtitle">Built on Next.js 15 — the same tech as Airbnb and TikTok. 100/100 Google PageSpeed. Loads in under 1.2 seconds globally.</div>
    <div class="card-grid" style="max-width:900px;margin-top:28px;grid-template-columns:1fr 1fr;gap:12px;">
      <div class="card"><div class="card-icon">✨</div><div class="card-title">Premium Design System</div><div class="card-text">Apple-quality aesthetics with animated hero sections, glassmorphism, and micro-interactions on every page.</div><div class="card-tag">Brand Authority</div></div>
      <div class="card"><div class="card-icon">📑</div><div class="card-title">6 Division Landing Pages</div><div class="card-text">Conversion-optimised pages per division — each with tailored CTAs and smart lead capture forms.</div><div class="card-tag">Lead Conversion</div></div>
      <div class="card"><div class="card-icon">🧮</div><div class="card-title">Smart Lead Magnets</div><div class="card-text">University Eligibility Checker, Property ROI Calculator, Visa Cost Estimator — capturing contact details before showing results.</div><div class="card-tag">Data Collection</div></div>
      <div class="card"><div class="card-icon">🔐</div><div class="card-title">Student Client Portal</div><div class="card-text">Students log in to check status, upload documents, track applications — reducing support calls by 60%.</div><div class="card-tag">Self-Service</div></div>
    </div>
  </div>

  <!-- SLIDE 6: SEO & ADS -->
  <div class="slide s-dark" data-slide="6">
    <div class="eyebrow">Solution 02 — SEO &amp; Digital Marketing</div>
    <div class="main-title">Get Found by the <span class="blue">Right People</span><br/>at the Right Time.</div>
    <div class="divider"></div>
    <div class="workflow-strip">
      <div class="wf-step hl"><div class="wf-icon">🔍</div><div class="wf-label">Google / Meta Ad</div><div class="wf-sub">or SEO Result</div></div>
      <div class="wf-arrow">→</div>
      <div class="wf-step"><div class="wf-icon">🖥️</div><div class="wf-label">Division Landing Page</div><div class="wf-sub">Targeted content</div></div>
      <div class="wf-arrow">→</div>
      <div class="wf-step hl"><div class="wf-icon">📋</div><div class="wf-label">Lead Magnet Tool</div><div class="wf-sub">Calculator / Form</div></div>
      <div class="wf-arrow">→</div>
      <div class="wf-step"><div class="wf-icon">⚡</div><div class="wf-label">Auto-Response</div><div class="wf-sub">WhatsApp + Email</div></div>
      <div class="wf-arrow">→</div>
      <div class="wf-step hl"><div class="wf-icon">💰</div><div class="wf-label">Converted Client</div><div class="wf-sub">Revenue</div></div>
    </div>
    <div class="stat-strip">
      <div class="stat-box blue"><div class="stat-num">5K+</div><div class="stat-label">Monthly visitors<br/>by Month 6</div></div>
      <div class="stat-box emerald"><div class="stat-num">25%</div><div class="stat-label">Click-to-lead<br/>conversion rate</div></div>
      <div class="stat-box purple"><div class="stat-num">4.2x</div><div class="stat-label">Average ROAS on<br/>Google Search Ads</div></div>
      <div class="stat-box amber"><div class="stat-num">₹180</div><div class="stat-label">Target cost per<br/>qualified lead</div></div>
    </div>
  </div>

  <!-- SLIDE 7: AUTOMATION -->
  <div class="slide s-gradient" data-slide="7">
    <div class="eyebrow">Solution 03 — Enquiry Automation</div>
    <div class="main-title">Every Lead. Captured.<br/>Replied. <span class="blue">In Under 60 Seconds.</span></div>
    <div class="divider"></div>
    <div class="subtitle">When a student enquires at 2am from India — they get a personalised WhatsApp reply, a branded email, and their details logged in CRM. Automatically. Zero human involvement.</div>
    <div class="card-grid" style="max-width:900px;margin-top:28px;grid-template-columns:1fr 1fr 1fr;gap:12px;">
      <div class="card"><div class="card-icon">💬</div><div class="card-title">WhatsApp Business API</div><div class="card-text">Auto-send personalised welcome messages, brochures, and next steps the moment a form is submitted.</div></div>
      <div class="card"><div class="card-icon">📧</div><div class="card-title">Email Drip Sequences</div><div class="card-text">7, 14, and 30-day automated nurturing campaigns with testimonials, success stories, and consultation prompts.</div></div>
      <div class="card"><div class="card-icon">🤖</div><div class="card-title">AI Chatbot (24/7)</div><div class="card-text">Answers FAQs, qualifies visitors, collects contacts, and books consultation slots — even on holidays.</div></div>
      <div class="card"><div class="card-icon">📍</div><div class="card-title">Smart Lead Routing</div><div class="card-text">Enquiries auto-tagged by division and routed to the right specialist — with all details pre-filled.</div></div>
      <div class="card"><div class="card-icon">⭐</div><div class="card-title">Lead Scoring Engine</div><div class="card-text">Every lead scored High / Medium / Low intent — so your team always focuses on the hottest opportunities first.</div></div>
      <div class="card"><div class="card-icon">🔄</div><div class="card-title">Missed Lead Recovery</div><div class="card-text">Automatic follow-up reminders for visitors who didn't convert: personalised, timely, effective re-engagement.</div></div>
    </div>
  </div>

  <!-- SLIDE 8: CRM -->
  <div class="slide s-dark" data-slide="8">
    <div class="eyebrow">Solution 04 — Custom CRM</div>
    <div class="main-title">Your Business. Fully Visible.<br/>One <span class="blue">Smart Dashboard.</span></div>
    <div class="divider"></div>
    <div class="subtitle">Purpose-built for Zeko Groups' 6-division operations. Not a generic tool — a system that thinks the way your business works.</div>
    <div class="card-grid" style="max-width:900px;margin-top:28px;grid-template-columns:1fr 1fr 1fr;gap:12px;">
      <div class="card"><div class="card-icon">📊</div><div class="card-title">Live Lead Dashboard</div><div class="card-text">Every enquiry the moment it arrives — sorted by division, stage, priority, and team member.</div></div>
      <div class="card"><div class="card-icon">🎓</div><div class="card-title">Student Pipeline</div><div class="card-text">Enquiry → Documents → Applied → Admitted → Enrolled. Full audit trail and deadline alerts.</div></div>
      <div class="card"><div class="card-icon">🏘️</div><div class="card-title">Property Management</div><div class="card-text">Track listings, buyer enquiries, viewings, and deals from first contact to signed agreement.</div></div>
      <div class="card"><div class="card-icon">📈</div><div class="card-title">Revenue Reports</div><div class="card-text">Weekly and monthly reports: enquiries, conversion rates, deal value, revenue pipeline.</div></div>
      <div class="card"><div class="card-icon">💬</div><div class="card-title">Communication Log</div><div class="card-text">Every WhatsApp, email, and call logged against each client profile. No team member out of the loop.</div></div>
      <div class="card"><div class="card-icon">🔗</div><div class="card-title">Cross-Division Intelligence</div><div class="card-text">Student enquiry auto-triggers Real Estate and Legal divisions — one lead becomes three revenue streams.</div></div>
    </div>
  </div>

  <!-- SLIDE 9: ROADMAP -->
  <div class="slide s-dark" data-slide="9">
    <div class="eyebrow">Delivery Roadmap</div>
    <div class="main-title">Results in <span class="blue">72 Hours</span>.<br/>Full Transformation in 90 Days.</div>
    <div class="divider"></div>
    <div class="phase-list">
      <div class="phase-item">
        <div class="phase-dot">01</div>
        <div class="phase-content">
          <div class="phase-name">Discovery &amp; Strategy Sprint</div>
          <div class="phase-timeline">⏱ Week 1</div>
          <div class="phase-tags"><span class="phase-tag">Brand Audit</span><span class="phase-tag">Keyword Research</span><span class="phase-tag">Competitor Analysis</span><span class="phase-tag">CRM Mapping</span></div>
        </div>
      </div>
      <div class="phase-item">
        <div class="phase-dot">02</div>
        <div class="phase-content">
          <div class="phase-name">Design &amp; Website Development</div>
          <div class="phase-timeline">⏱ Weeks 2–4</div>
          <div class="phase-tags"><span class="phase-tag">Premium Design (Figma)</span><span class="phase-tag">Next.js Build</span><span class="phase-tag">6 Division Pages</span><span class="phase-tag">Lead Tools</span><span class="phase-tag">SEO Setup</span></div>
        </div>
      </div>
      <div class="phase-item">
        <div class="phase-dot">03</div>
        <div class="phase-content">
          <div class="phase-name">CRM &amp; Automation Build</div>
          <div class="phase-timeline">⏱ Weeks 3–6</div>
          <div class="phase-tags"><span class="phase-tag">Custom CRM</span><span class="phase-tag">WhatsApp API</span><span class="phase-tag">Email Sequences</span><span class="phase-tag">AI Chatbot</span><span class="phase-tag">Lead Scoring</span></div>
        </div>
      </div>
      <div class="phase-item">
        <div class="phase-dot">04</div>
        <div class="phase-content">
          <div class="phase-name">Launch &amp; Ad Campaign Activation</div>
          <div class="phase-timeline">⏱ Weeks 7–8</div>
          <div class="phase-tags"><span class="phase-tag">Website Go-Live</span><span class="phase-tag">Google Ads</span><span class="phase-tag">Meta Ads</span><span class="phase-tag">Google Business</span><span class="phase-tag">Analytics</span></div>
        </div>
      </div>
      <div class="phase-item">
        <div class="phase-dot">05</div>
        <div class="phase-content">
          <div class="phase-name">Growth, Optimise &amp; Scale</div>
          <div class="phase-timeline">⏱ Month 3+</div>
          <div class="phase-tags"><span class="phase-tag">Monthly SEO Content</span><span class="phase-tag">Ad Optimisation</span><span class="phase-tag">CRM Upgrades</span><span class="phase-tag">Monthly ROI Reports</span></div>
        </div>
      </div>
    </div>
  </div>

  <!-- SLIDE 10: ROI -->
  <div class="slide s-dark" data-slide="10">
    <div class="eyebrow">Return on Investment</div>
    <div class="main-title">What You Invest.<br/><span class="blue">What You Get Back.</span></div>
    <div class="divider"></div>
    <table class="roi-table">
      <thead>
        <tr>
          <th>Metric</th>
          <th>Before WebFarm</th>
          <th>After 90 Days</th>
          <th>Uplift</th>
        </tr>
      </thead>
      <tbody>
        <tr><td class="td-metric-r">Monthly Website Enquiries</td><td class="td-before">8–12</td><td>80–120</td><td class="td-up">+900%</td></tr>
        <tr><td class="td-metric-r">Lead-to-Client Conversion Rate</td><td class="td-before">~8%</td><td>22–28%</td><td class="td-up">+240%</td></tr>
        <tr><td class="td-metric-r">Response Time to Leads</td><td class="td-before">4–24 hours</td><td>&lt;60 seconds</td><td class="td-up">1,440x faster</td></tr>
        <tr><td class="td-metric-r">Monthly Revenue Pipeline</td><td class="td-before">~$8,000</td><td>$35,000–$60,000</td><td class="td-up">+450%</td></tr>
        <tr><td class="td-metric-r">Website Organic Traffic</td><td class="td-before">~200 visits/mo</td><td>5,000+ visits/mo</td><td class="td-up">+2,400%</td></tr>
      </tbody>
    </table>
    <div class="stat-strip" style="margin-top:24px;">
      <div class="stat-box blue"><div class="stat-num">$4,999</div><div class="stat-label">Growth Suite<br/>One-time investment</div></div>
      <div class="stat-box emerald"><div class="stat-num">$35K+</div><div class="stat-label">Monthly pipeline<br/>within 90 days</div></div>
      <div class="stat-box purple"><div class="stat-num">7x</div><div class="stat-label">Projected ROI<br/>within Year 1</div></div>
      <div class="stat-box amber"><div class="stat-num">4 wk</div><div class="stat-label">First qualified<br/>leads from ads</div></div>
    </div>
  </div>

  <!-- SLIDE 11: WHY WEBFARM -->
  <div class="slide s-dark" data-slide="11">
    <div class="eyebrow">Why WebFarm Technology</div>
    <div class="main-title">We Don't Just Build.<br/><span class="blue">We Grow Businesses.</span></div>
    <div class="divider"></div>
    <div class="subtitle">A premium digital product studio — building enterprise-grade web applications, automation systems, and growth engines for international businesses across 12 countries.</div>
    <div class="card-grid" style="max-width:900px;margin-top:28px;grid-template-columns:1fr 1fr 1fr;gap:12px;">
      <div class="card"><div class="card-icon">🏆</div><div class="card-title">Proven Track Record</div><div class="card-text">Delivered 50+ projects across India, UAE, Georgia, and the UK. Real results, real businesses.</div></div>
      <div class="card"><div class="card-icon">⚡</div><div class="card-title">Enterprise-Grade Quality</div><div class="card-text">We build with Next.js, TypeScript, and cloud infrastructure — the same stack as global tech leaders.</div></div>
      <div class="card"><div class="card-icon">🎯</div><div class="card-title">Results-Focused Only</div><div class="card-text">We measure success by your revenue growth — not by hours logged or lines of code written.</div></div>
      <div class="card"><div class="card-icon">🔄</div><div class="card-title">Agile Delivery</div><div class="card-text">Weekly progress updates. First deliverables within 72 hours. Full transparency, zero black boxes.</div></div>
      <div class="card"><div class="card-icon">🌍</div><div class="card-title">International Experience</div><div class="card-text">We understand the India–GCC–Georgia market dynamics. We speak your clients' language.</div></div>
      <div class="card"><div class="card-icon">🤝</div><div class="card-title">Long-Term Partnership</div><div class="card-text">Not a one-off vendor. A growth partner committed to scaling Zeko Groups year after year.</div></div>
    </div>
  </div>

  <!-- SLIDE 12: CTA -->
  <div class="slide s-dark" data-slide="12">
    <div class="cta-pill"><div class="cta-pill-dot"></div>Ready to Start?</div>
    <div class="main-title">Let's Build Your<br/><span class="blue">Digital Empire.</span></div>
    <div class="divider"></div>
    <div class="subtitle" style="margin-bottom:0;">Confirm today. We onboard this week. First results visible within 72 hours of kickoff.</div>
    <div class="metrics" style="margin-top:28px;">
      <div class="metric"><div class="metric-num" style="font-size:24px;">Step 01</div><div class="metric-label" style="margin-top:8px;">Confirm &amp; Sign<br/>the Agreement Today</div></div>
      <div class="metric"><div class="metric-num" style="font-size:24px;">Step 02</div><div class="metric-label" style="margin-top:8px;">Onboarding Call<br/>This Week</div></div>
      <div class="metric"><div class="metric-num" style="font-size:24px;">Step 03</div><div class="metric-label" style="margin-top:8px;">First Deliverables<br/>Live in 72 Hours</div></div>
    </div>
    <div class="contact-row">
      <div class="contact-box"><div class="contact-label">WhatsApp</div><div class="contact-value">+91 98765 43210</div></div>
      <div class="contact-box"><div class="contact-label">Email</div><div class="contact-value">hello@webfarmtech.com</div></div>
      <div class="contact-box"><div class="contact-label">Website</div><div class="contact-value">webfarmtech.com</div></div>
    </div>
    <div style="margin-top:40px;font-size:11px;color:rgba(255,255,255,0.2);font-weight:600;letter-spacing:0.06em;">© 2026 WebFarm Technology · This proposal is confidential and prepared exclusively for Zeko Groups.</div>
  </div>

</div>

<div class="controls">
  <button class="btn" id="prevBtn" onclick="navigate(-1)">←</button>
  <span class="slide-counter" id="counter">1 / 12</span>
  <button class="btn" id="nextBtn" onclick="navigate(1)">→</button>
</div>

<script>
  const slides = document.querySelectorAll('.slide');
  const total = slides.length;
  let current = 0;

  function showSlide(n) {
    slides[current].classList.remove('active');
    current = (n + total) % total;
    slides[current].classList.add('active', 'anim-in');
    setTimeout(() => slides[current].classList.remove('anim-in'), 500);
    document.getElementById('counter').textContent = (current + 1) + ' / ' + total;
    document.getElementById('slideNumBadge').textContent = String(current + 1).padStart(2,'0') + ' / ' + String(total).padStart(2,'0');
    document.getElementById('progress').style.width = ((current + 1) / total * 100) + '%';
  }

  function navigate(dir) { showSlide(current + dir); }

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') navigate(1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') navigate(-1);
  });

  // Touch support
  let touchStartX = 0;
  document.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; });
  document.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) navigate(dx < 0 ? 1 : -1);
  });

  // Init progress
  document.getElementById('progress').style.width = (1 / total * 100) + '%';
<\/script>
</body>
</html>\`;

// ─── WRITE PPT HTML ──────────────────────────────────────────────────────────
const pptHtmlPath = path.join(destDir, "Zeko-Groups-Pitch-Deck.html");
fs.writeFileSync(pptHtmlPath, pptHtml, "utf8");
console.log("✓ Pitch Deck HTML written:", pptHtmlPath);

console.log("\\n═══════════════════════════════════════════════");
console.log("✅ All Zeko Groups documents generated!");
console.log("───────────────────────────────────────────────");
console.log("📄 PDF Proposal:", proposalPdfPath);
console.log("📊 HTML PPT Deck:", pptHtmlPath);
console.log("📁 Output folder:", destDir);
console.log("═══════════════════════════════════════════════\\n");
