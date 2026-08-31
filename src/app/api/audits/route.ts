import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";
import { AuditRepository } from '@/modules/growth/repositories/AuditRepository';
// Helper to normalize and validate URL
function normalizeUrl(targetUrl: string): string {
  let url = targetUrl.trim();
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }
  return url;
}

// 1. GET: List all audits (Admin authorized)
export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const list = await AuditRepository.fetchAuditsList(tenantId);
    return NextResponse.json({ audits: list }, { status: 200 });
  } catch (err: any) {
    console.error('❌ GET /api/audits error:', err);
    return NextResponse.json({ message: 'Error fetching audits list.' }, { status: 500 });
  }
}

// 2. POST: Execute a website audit & save (Admin authorized)
export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { lead_id, website_url } = await req.json();
    if (!website_url) {
      return NextResponse.json({ message: 'Website URL is required.' }, { status: 400 });
    }

    const targetUrl = normalizeUrl(website_url);
    let hostname = '';
    try {
      hostname = new URL(targetUrl).hostname;
    } catch {
      return NextResponse.json({ message: 'Invalid URL format.' }, { status: 400 });
    }


    // ─── RUN SERVER-SIDE AUTOMATED AUDIT CHECKS ──────────────────────
    let htmlContent = '';
    let responseTimeMs = 0;
    let httpsEnabled = targetUrl.startsWith('https://');
    let sslValid = false;
    let headers: any = {};
    let sitemapFound = false;
    let robotsFound = false;

    const startTime = Date.now();
    try {
      const res = await fetch(targetUrl, {
        headers: { 'User-Agent': 'WebFarmAuditEngine/1.0 (Enterprise Website Auditor)' },
        next: { revalidate: 0 }
      });
      responseTimeMs = Date.now() - startTime;
      htmlContent = await res.text();
      sslValid = httpsEnabled; // Simple proxy indicator for standard secure fetch resolution
      res.headers.forEach((val, key) => {
        headers[key] = val;
      });
    } catch (fetchErr) {
      console.warn(`Initial fetch failed for ${targetUrl}:`, fetchErr);
      // Try insecure HTTP fallback if HTTPS timed out
      if (targetUrl.startsWith('https://')) {
        const httpFallbackUrl = targetUrl.replace(/^https:/i, 'http:');
        try {
          const fallbackRes = await fetch(httpFallbackUrl, {
            headers: { 'User-Agent': 'WebFarmAuditEngine/1.0' },
            next: { revalidate: 0 }
          });
          responseTimeMs = Date.now() - startTime;
          htmlContent = await fallbackRes.text();
          httpsEnabled = false;
          sslValid = false;
          fallbackRes.headers.forEach((val, key) => {
            headers[key] = val;
          });
        } catch {
          return NextResponse.json({ message: 'Unable to connect to host. Verification timed out or hostname is unreachable.' }, { status: 502 });
        }
      } else {
        return NextResponse.json({ message: 'Unable to connect to host. Verification timed out or hostname is unreachable.' }, { status: 502 });
      }
    }

    // Check robots.txt and sitemap.xml
    try {
      const robotsUrl = `${new URL(targetUrl).origin}/robots.txt`;
      const robotsRes = await fetch(robotsUrl);
      robotsFound = robotsRes.status === 200;
    } catch {}

    try {
      const sitemapUrl = `${new URL(targetUrl).origin}/sitemap.xml`;
      const sitemapRes = await fetch(sitemapUrl);
      sitemapFound = sitemapRes.status === 200;
    } catch {}

    // Parse HTML features
    const hasTitle = /<title>(.*?)<\/title>/i.test(htmlContent);
    const hasMetaDescription = /<meta\s+name=["']description["']\s+content=["'](.*?)["']/i.test(htmlContent) ||
                              /<meta\s+content=["'](.*?)["']\s+name=["']description["']/i.test(htmlContent);
    
    // Viewport tag checks
    const hasViewport = /<meta\s+name=["']viewport["']/i.test(htmlContent);
    
    // Heading checks
    const h1Matches = htmlContent.match(/<h1/gi) || [];
    const h2Matches = htmlContent.match(/<h2/gi) || [];
    
    // Alt attribute check
    const imgMatches = htmlContent.match(/<img\s+[^>]*>/gi) || [];
    let imagesWithAltCount = 0;
    imgMatches.forEach(imgTag => {
      if (/alt=["'](.*?)["']/i.test(imgTag)) {
        imagesWithAltCount++;
      }
    });
    const missingAltCount = imgMatches.length - imagesWithAltCount;

    // Branding checks
    const hasLogo = /logo|brand/i.test(htmlContent) || /src=["'][^"']*logo[^"']*["']/i.test(htmlContent);

    // Business checks
    const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(htmlContent);
    const hasPhone = /(\+?\d{1,4}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(htmlContent);
    const hasCta = /btn|button|cta|get started|contact|quote/i.test(htmlContent);

    // Security Headers check
    const hsts = !!(headers['strict-transport-security']);
    const xFrame = !!(headers['x-frame-options']);
    const xContent = !!(headers['x-content-type-options']);

    // Tech Framework Check
    let techStack = 'Traditional Web Framework / Static Site';
    if (/_next/i.test(htmlContent) || /__next/i.test(htmlContent)) techStack = 'Next.js React Framework';
    else if (/react/i.test(htmlContent)) techStack = 'React Single Page App';
    else if (/wp-content|wordpress/i.test(htmlContent)) techStack = 'WordPress CMS';
    else if (/gatsby/i.test(htmlContent)) techStack = 'Gatsby Static Site';

    // ─── COMPUTE HEURISTIC HEALTH SCORES ─────────────────────────────
    let seoScore = 100;
    if (!hasTitle) seoScore -= 20;
    if (!hasMetaDescription) seoScore -= 20;
    if (h1Matches.length === 0) seoScore -= 20;
    if (h1Matches.length > 2) seoScore -= 10;
    if (!robotsFound) seoScore -= 10;
    if (!sitemapFound) seoScore -= 10;

    let uxBrandingScore = 100;
    if (!hasViewport) uxBrandingScore -= 30;
    if (!hasLogo) uxBrandingScore -= 20;
    if (imgMatches.length > 0 && missingAltCount / imgMatches.length > 0.5) uxBrandingScore -= 20;

    let securityScore = 100;
    if (!httpsEnabled) securityScore -= 40;
    if (!sslValid) securityScore -= 20;
    if (!hsts) securityScore -= 15;
    if (!xFrame) securityScore -= 15;
    if (!xContent) securityScore -= 10;

    let performanceScore = 100;
    if (responseTimeMs > 2000) performanceScore -= 30;
    else if (responseTimeMs > 1000) performanceScore -= 15;
    else if (responseTimeMs > 500) performanceScore -= 5;
    
    // Simulate deductions for image compression checks
    if (imgMatches.length > 15) performanceScore -= 10;

    let businessScore = 100;
    if (!hasEmail && !hasPhone) businessScore -= 40;
    if (!hasCta) businessScore -= 30;

    let bestPracticesScore = 100;
    if (!hasViewport) bestPracticesScore -= 30;
    if (!hsts) bestPracticesScore -= 20;

    // Ensure scores stay bound between 0 and 100
    seoScore = Math.max(30, Math.min(100, seoScore));
    uxBrandingScore = Math.max(30, Math.min(100, uxBrandingScore));
    securityScore = Math.max(30, Math.min(100, securityScore));
    performanceScore = Math.max(30, Math.min(100, performanceScore));
    businessScore = Math.max(30, Math.min(100, businessScore));
    bestPracticesScore = Math.max(30, Math.min(100, bestPracticesScore));

    const healthScore = Math.round(
      (seoScore + uxBrandingScore + securityScore + performanceScore + businessScore + bestPracticesScore) / 6
    );

    const scores = {
      branding: uxBrandingScore,
      ux: uxBrandingScore,
      seo: seoScore,
      performance: performanceScore,
      business_features: businessScore,
      security: securityScore,
      technical_best_practices: bestPracticesScore
    };

    const checks = {
      https: httpsEnabled,
      ssl: sslValid,
      title: hasTitle,
      description: hasMetaDescription,
      viewport: hasViewport,
      h1Count: h1Matches.length,
      h2Count: h2Matches.length,
      imageCount: imgMatches.length,
      missingAltCount,
      logoIdentified: hasLogo,
      contactEmailFound: hasEmail,
      contactPhoneFound: hasPhone,
      ctaButtonFound: hasCta,
      hsts,
      xFrame,
      xContent,
      techStack,
      responseTimeMs,
      robotsFound,
      sitemapFound,
      // Clearly labeled unsupported audits (mocked/future specs)
      lighthouseMetrics: 'Unsupported (Future Lighthouse API Integration)',
      chromeHeadlessScreenshots: 'Unsupported (Future Puppeteer Integration)',
      pagespeedDiagnosticIndex: 'Unsupported (Future PageSpeed API Integration)',
      emailDomainRecords: 'Unsupported (Future MX/DKIM/SPF DNS Check)'
    };

    // ─── AI-ASSISTED SUMMARY GENERATION ──────────────────────────────
    let aiSummary = '';
    let aiRecs: any[] = [];

    // Construct failed checklist summary for Gemini context
    const failedChecksList = [];
    if (!httpsEnabled) failedChecksList.push('Missing secure SSL redirection');
    if (!hasTitle) failedChecksList.push('Missing SEO meta title tag');
    if (!hasMetaDescription) failedChecksList.push('Missing SEO meta description tag');
    if (!hasViewport) failedChecksList.push('Missing responsive mobile viewport tag');
    if (h1Matches.length === 0) failedChecksList.push('Missing H1 landing headings');
    if (missingAltCount > 0) failedChecksList.push(`${missingAltCount} images lacking Alt descriptors`);
    if (!hasLogo) failedChecksList.push('No visible company logo branding detected');
    if (!hasEmail && !hasPhone) failedChecksList.push('No direct contact email or phone point identified');
    if (!hasCta) failedChecksList.push('Missing clear call-to-action indicators');

    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const prompt = `
          You are the WebFarm Technology Lead Senior Systems Architect and Digital Business Consultant.
          Analyze the following website audit report details:
          URL: ${targetUrl}
          Overall Health Score: ${healthScore}/100
          Category Scores: ${JSON.stringify(scores)}
          Failed Audit Checks: ${JSON.stringify(failedChecksList)}

          Please generate a response in valid JSON format ONLY, containing these two keys:
          {
            "summary": "A 2 paragraph professional, high-level executive summary highlighting the primary bottlenecks (UX, SEO, technical, or speed) and their direct impact on the company's business metrics, customer trust, and conversion rate.",
            "recommendations": [
              { "priority": "High", "issue": "Brief issue description", "action": "Clear, actionable step-by-step optimization fix" },
              { "priority": "Medium", "issue": "Brief issue description", "action": "Clear, actionable step-by-step optimization fix" },
              { "priority": "Low", "issue": "Brief issue description", "action": "Clear, actionable step-by-step optimization fix" }
            ]
          }
          Do not include any markdown styling, code blocks, or triple backticks in the response. Output pure JSON only.
        `;
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        const replyText = response.text || '';
        // Extract raw JSON string
        const jsonStr = replyText.replace(/```json|```/gi, '').trim();
        const parsed = JSON.parse(jsonStr);
        aiSummary = parsed.summary;
        aiRecs = parsed.recommendations;
      } catch (err) {
        console.error('❌ Gemini audit generation failed, using fallback preset:', err);
      }
    }

    // Heuristics fallback if Gemini is offline or not configured
    if (!aiSummary || aiRecs.length === 0) {
      aiSummary = `The automated audit of ${hostname} reveals several areas of optimization that directly affect operational speed and user conversion metrics. With a calculated health score of ${healthScore}/100, the platform possesses a solid structural base but is hindered by specific performance bottlenecks and search engine indexing obstacles. Implementing WebFarm's recommended engineering fixes will significantly enhance both organic customer visibility and operational conversions.`;
      
      aiRecs = [];
      if (!httpsEnabled) {
        aiRecs.push({
          priority: "High",
          issue: "Lack of SSL security / Insecure HTTP connectivity",
          action: "Redirect all HTTP traffic to HTTPS and verify that a modern TLS 1.3 certificate is correctly configured on the server load balancer."
        });
      }
      if (!hasViewport) {
        aiRecs.push({
          priority: "High",
          issue: "Missing Mobile Viewport Tag",
          action: "Add <meta name='viewport' content='width=device-width, initial-scale=1'> to the HTML head to enable proper viewport scaling on mobile devices."
        });
      }
      if (!hasTitle || !hasMetaDescription) {
        aiRecs.push({
          priority: "Medium",
          issue: "Sub-optimal SEO Metadata Tags",
          action: "Write unique, keyword-rich meta title (under 60 chars) and meta description (under 160 chars) matching your target customer search intents."
        });
      }
      if (h1Matches.length === 0) {
        aiRecs.push({
          priority: "Medium",
          issue: "Incorrect Heading Tag Hierarchy",
          action: "Ensure there is exactly one <h1> tag representing the main landing page headline, followed by logical sequential <h2> and <h3> tags."
        });
      }
      if (missingAltCount > 0) {
        aiRecs.push({
          priority: "Low",
          issue: "Images lacking alternative text descriptors (Alt Tags)",
          action: "Add descriptive, SEO-optimized alt attributes to all <img> tags to improve screen reader accessibility and image indexing."
        });
      }
      if (aiRecs.length < 3) {
        aiRecs.push({
          priority: "Low",
          issue: "Performance: Large Uncompressed Images",
          action: "Convert all banner PNG/JPEG assets into modern WebP or AVIF formats and integrate lazy loading for below-the-fold assets."
        });
      }
    }

    // Save to relational database    // Wait for insertion
    const saved = await AuditRepository.insertAudit(tenantId, {
      lead_id: lead_id || null,
      website_url: targetUrl,
      health_score: healthScore,
      scores: JSON.stringify(scores),
      checks: JSON.stringify(checks),
      ai_summary: aiSummary,
      ai_recommendations: JSON.stringify(aiRecs)
    });

    return NextResponse.json({
      message: 'Audit completed and saved.',
      id: saved.id,
      health_score: healthScore,
      scores,
      checks,
      ai_summary: aiSummary,
      ai_recommendations: aiRecs
    }, { status: 200 });

  } catch (err: any) {
    console.error('❌ GET /api/audits POST error:', err);
    return NextResponse.json({ message: 'Error processing audit.', details: err.message }, { status: 500 });
  }
}
