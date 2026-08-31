# Enterprise Website Scanner Architecture

The Scanner is a modular, rule-based engine separating the fetch pipeline from the scan pipeline to enable deep deterministic HTML analysis.

## Key Constraints
1. **No AI**: All detection uses deterministic pattern matching.
2. **No Puppeteer**: Only standard HTTP fetch clients are used.
3. **Repository Pattern**: Data persistence uses DTOs strictly.
