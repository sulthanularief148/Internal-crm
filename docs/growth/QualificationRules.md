# Qualification Rules

## Definition
Maps opportunity attributes into definitive qualification stages.

## Levels
- `Sales Qualified (SQL)`: Score >= 80
- `Qualified`: Score >= 60
- `Warm`: Score >= 40
- `Cold`: Score < 40

These thresholds are evaluated by the `QualificationEngine`. Future implementations will offload these hardcoded limits to `growth_qualification_rules` for dynamic tuning.
