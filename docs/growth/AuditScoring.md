# Audit Scoring Rules

The `WebsiteAuditReportEngine` aggregates scoring.

## Thresholds
- **Critical Issues (<50)**: Forces an immediate 'Critical' priority flag on the report.
- **High Issues (50-70)**: Flagged as 'High' priority.
- **Moderate (70-85)**: Acceptable but room for growth.
- **Excellent (>85)**: Highlighted as a strength in the Executive Summary.

## Business Impact
Impact is calculated using `BusinessImpactEngine.ts`. 
If a company is `Enterprise` (>500 employees), the estimated lost leads due to SEO visibility is multiplied by 10x compared to an SMB.
