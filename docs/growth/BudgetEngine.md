# Budget Engine

## Overview
The `BudgetEstimationEngine` calculates realistic project budget estimates based on the recommended services and company properties.

## Rule Logic
1. **Base Service Costs**: Every service belongs to a category with a configurable base price (e.g., Enterprise Software = $25,000, Web Development = $5,000).
2. **Multipliers**: Applied based on company size.
   - Enterprise: `2.5x`
   - Mid-Market: `1.5x`

## Outputs
- `low`: Average * 0.7
- `average`: Computed Base * Multiplier
- `high`: Average * 1.5
- `currencyIndependent`: Boolean flag to allow dynamic currency rendering on the frontend.
