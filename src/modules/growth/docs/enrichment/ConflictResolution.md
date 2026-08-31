# Conflict Resolution Engine

The `ConflictResolutionEngine` prevents silent data overwrites.

When a provider returns a Phone Number (e.g., +1-555-0101) but the database already has (+1-555-0202):
1. A record is created in `growth_enrichment_conflicts`.
2. Both values, sources, and confidence scores are logged.
3. The conflict is marked as 'Pending' for dashboard review or resolved automatically via Merge Engine policies.
