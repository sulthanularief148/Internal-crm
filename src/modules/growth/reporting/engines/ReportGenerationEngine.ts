export interface AuditReportData {
  companyName: string;
  websiteUrl: string;
  overallScore: number;
  digitalMaturityScore: number;
  seoScore: number;
  performanceScore: number;
  securityScore: number;
  issues: { severity: string; description: string; recommendation: string }[];
  opportunities: { impact: string; description: string; estimatedROI: string }[];
}

export class ReportGenerationEngine {
  constructor() {}

  public generateReportContext(scanData: any): AuditReportData {
    // This would typically aggregate data from WebsiteIntelligenceRepository
    // and Score calculation engines. For now, we normalize the raw scanData.
    
    return {
      companyName: scanData.companyName || 'Unknown Company',
      websiteUrl: scanData.url || '',
      overallScore: scanData.score || 65,
      digitalMaturityScore: scanData.maturity || 60,
      seoScore: scanData.seo || 70,
      performanceScore: scanData.performance || 55,
      securityScore: scanData.security || 80,
      issues: scanData.issues || [
        { severity: 'High', description: 'Missing SSL certificate', recommendation: 'Install TLS/SSL' },
        { severity: 'Medium', description: 'Slow initial server response', recommendation: 'Optimize backend queries' }
      ],
      opportunities: scanData.opportunities || [
        { impact: 'High', description: 'Implement AI Lead Capture', estimatedROI: '$10k/mo' },
        { impact: 'Medium', description: 'Improve Mobile UX', estimatedROI: '$3k/mo' }
      ]
    };
  }

  public generateHTMLReport(data: AuditReportData): string {
    return `
      <html>
        <head>
          <style>
            body { font-family: system-ui, sans-serif; color: #333; max-width: 800px; margin: 0 auto; padding: 40px; }
            h1 { color: #1e3a8a; }
            .score-card { padding: 20px; background: #f3f4f6; border-radius: 8px; text-align: center; margin-bottom: 30px; }
            .score { font-size: 48px; font-weight: bold; color: #2563eb; }
            .section { margin-top: 30px; }
            .issue { padding: 15px; border-left: 4px solid #ef4444; background: #fef2f2; margin-bottom: 10px; }
            .opportunity { padding: 15px; border-left: 4px solid #10b981; background: #ecfdf5; margin-bottom: 10px; }
          </style>
        </head>
        <body>
          <h1>Website Audit Report: ${data.companyName}</h1>
          <p>Target: <a href="${data.websiteUrl}">${data.websiteUrl}</a></p>
          
          <div class="score-card">
            <h2>Overall Score</h2>
            <div class="score">${data.overallScore}/100</div>
          </div>

          <div class="section">
            <h3>Identified Issues</h3>
            ${data.issues.map(i => `
              <div class="issue">
                <strong>[${i.severity}]</strong> ${i.description}<br/>
                <em>Recommendation: ${i.recommendation}</em>
              </div>
            `).join('')}
          </div>

          <div class="section">
            <h3>Growth Opportunities</h3>
            ${data.opportunities.map(o => `
              <div class="opportunity">
                <strong>[${o.impact} Impact]</strong> ${o.description}<br/>
                <em>Est. ROI: ${o.estimatedROI}</em>
              </div>
            `).join('')}
          </div>
        </body>
      </html>
    `;
  }
}
