# Audit Architecture

The Website Audit Report Engine acts as the aggregation and formatting layer of the GrowthOS Pipeline.

## Inputs
1. `WebsiteAssessmentDTO` (The raw intelligence)
2. `CompanyIntelligenceDTO` (The business context)
3. `OpportunityDTO` (The CRM deal data)
4. `SalesRecommendationDTO` (The suggested pitch)

## Processing Layer
- **BusinessImpactEngine**: Transforms arbitrary scores into monetary/business impact statements.
- **AuditRecommendationEngine**: Decides what the client should explicitly do based on thresholds.
- **WebsiteAuditReportEngine**: Merges sections, scoring, and impact into a `WebsiteAuditReportDTO`.

## Output Layer
- **PdfTemplateEngine**: Embeds the `WebsiteAuditReportDTO` into a branded HTML layout (Light/Dark/Print themes).

## Interfaces (Sprint 8)
We have stubbed `IHtmlParser`, `IScreenshotEngine`, `ILighthouseIntegration`, etc., to allow for future microservices to inject real-time crawling data into this engine natively.
