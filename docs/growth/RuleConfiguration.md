# Rule Configuration

The Website Intelligence engine is fully rule-based. Rules are decoupled from the code and can be configured in the database.

## Table: `growth_website_rules`

### Schema Structure
- `category`: e.g. 'SEO', 'Security'
- `rule_key`: Unique identifier for the rule logic (e.g. `check_meta_title`)
- `rule_config`: JSON payload dictating the evaluation parameters.

### Example Configuration
```json
{
  "targetField": "metaTitle",
  "condition": "exists",
  "successScore": 20,
  "failureMessage": "Missing Meta Title.",
  "successMessage": "Meta Title is present."
}
```

These rules are loaded dynamically by the Repository and applied by the Assessment Engines, allowing administrators to modify scoring logic without touching the codebase.
