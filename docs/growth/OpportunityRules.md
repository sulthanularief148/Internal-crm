# Opportunity Rules

This defines the configuration mechanisms for evaluating opportunities.

## Rule Structure
All rules are modeled to be configurable in the `growth_opportunity_rules` table.

- **Category**: Area of evaluation (e.g., 'Score', 'Service').
- **Rule Key**: Unique logic identifier (e.g., `high_value_industry`).
- **Rule Config**: JSON payload defining thresholds and multipliers.

## Example Config
```json
{
  "targetIndustry": ["Finance", "Healthcare"],
  "bonusScore": 20
}
```

The `PriorityEngine` calculates `opportunityScore` using digital maturity gaps and industry values defined in these rules.
