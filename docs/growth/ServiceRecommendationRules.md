# Service Recommendation Rules

The `ServiceRecommendationEngine` suggests potential services to pitch to a company based on their intelligence profile.

## Default Rules
- **Missing Website**: Recommend "Corporate Website"
- **Has Website**: Recommend "Website Redesign" and "SEO"
- **Missing Professional Email**: Recommend "Branding"
- **Retail/Ecommerce Industry**: Recommend "Inventory System", "Digital Marketing"
- **Logistics/Transport Industry**: Recommend "Fleet Management"
- **Tech/Software Industry**: Recommend "AI Automation"
- **Default**: Recommend "CRM"

## Database Rules
Can be configured in `growth_business_rules` with `rule_type = 'ServiceRecommendation'`.

**Schema**:
```json
{
  "condition": "IndustryMatch",
  "industryMatch": "finance",
  "service": "Fintech Solutions"
}
```
Or:
```json
{
  "condition": "MissingWebsite",
  "service": "Landing Page"
}
```
