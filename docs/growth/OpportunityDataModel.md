# Opportunity Data Model

The Enterprise Opportunity Intelligence Engine utilizes 10 isolated tables in the Growth schema:

1. `growth_opportunities`: The core opportunity record mapped to `company_id`.
2. `growth_opportunity_scores`: Quantifiable metrics (Priority, Confidence, Risk, Readiness).
3. `growth_opportunity_rules`: Configurable evaluation rules.
4. `growth_service_catalog`: Master list of services and base prices.
5. `growth_service_mapping_rules`: Mappings from industry/metrics to services.
6. `growth_budget_rules`: Multipliers and logic for budget estimation.
7. `growth_timeline_rules`: Logic for project sizing and duration.
8. `growth_next_actions`: Prescribed CRM sales activities and deadlines.
9. `growth_opportunity_versions`: Architectural support for tracking JSON snapshots over time.
10. `growth_opportunity_history`: Audit trail for opportunity generation and updates.
