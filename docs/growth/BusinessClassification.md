# Business Classification Rules

The BusinessClassifier uses fallback logic and database-driven rules to classify incoming companies.

## Default Fallback Logic
- **Business Category**: Inferred from website domain (e.g., `.edu` -> Education, `.gov` -> Government) and company name keywords (e.g., "tech" -> Technology).
- **Region**: Inferred from phone prefixes (`+1` -> North America, `+44`/`+49` -> Europe).
- **Industry**: Uses existing normalized industry, falling back to 'Unknown'.

## Configurable Rules
Administrators can store rules in the `growth_business_rules` table where `rule_type = 'Classification'`.

**Schema**:
```json
{
  "field": "email",
  "contains": "gov",
  "result": "Government"
}
```
If the raw data field matches the `contains` string, the `rule_key` (e.g., `businessCategory`) is assigned the `result` value.
