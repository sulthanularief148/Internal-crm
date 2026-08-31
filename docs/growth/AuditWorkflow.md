# Audit Workflow

1. **Lead Enters Pipeline**.
2. Upstream Intelligence stages gather metadata.
3. Upstream Opportunity stages score the lead.
4. Upstream Recommendation stage picks the best sales package.
5. **Audit Stage** triggers `WebsiteAuditReportEngine`.
6. Raw data is transformed into a narrative `WebsiteAuditReportDTO`.
7. `PdfTemplateEngine` wraps the DTO in branded HTML.
8. Dashboard displays the new report in the "Pending Reviews" or "Generated Reports" feed.
9. Sales Rep can preview, download, and email to the prospect directly from the `CompanyProfile`.
