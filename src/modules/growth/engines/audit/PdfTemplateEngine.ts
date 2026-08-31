export class PdfTemplateEngine {
  getTemplate(theme: 'light' | 'dark' | 'print'): string {
    const baseCss = `
      body { font-family: 'Inter', sans-serif; margin: 0; padding: 40px; }
      .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #ccc; padding-bottom: 20px; margin-bottom: 40px; }
      .logo { font-size: 24px; font-weight: 900; }
      .title { font-size: 32px; font-weight: 800; margin-bottom: 10px; }
      .section { margin-bottom: 40px; }
      .section-title { font-size: 20px; font-weight: 700; border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 20px; }
      .score-card { padding: 20px; border-radius: 8px; margin-bottom: 20px; display: inline-block; width: 45%; margin-right: 2%; }
      .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #ccc; text-align: center; font-size: 12px; }
    `;

    const lightTheme = `
      body { background: #ffffff; color: #111827; }
      .score-card { background: #f3f4f6; border: 1px solid #e5e7eb; }
      .logo { color: #2563eb; }
    `;

    const darkTheme = `
      body { background: #0f172a; color: #f8fafc; }
      .score-card { background: #1e293b; border: 1px solid #334155; }
      .header { border-bottom-color: #334155; }
      .section-title { border-bottom-color: #334155; }
      .footer { border-top-color: #334155; color: #94a3b8; }
      .logo { color: #3b82f6; }
    `;

    const printTheme = `
      body { background: #ffffff; color: #000000; padding: 0; }
      @page { margin: 2cm; }
      .score-card { border: 1px solid #000; }
      .logo { color: #000; }
    `;

    let activeThemeCss = lightTheme;
    if (theme === 'dark') activeThemeCss = darkTheme;
    if (theme === 'print') activeThemeCss = printTheme;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          ${baseCss}
          ${activeThemeCss}
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">WebFarm Technology</div>
          <div class="meta">Website Audit Report</div>
        </div>
        
        <div class="content">
          <!-- CONTENT_PLACEHOLDER -->
        </div>

        <div class="footer">
          Prepared by WebFarm Technology | Generated on {{DATE}} | Page 1
        </div>
      </body>
      </html>
    `;
  }
}
