# Risk Engine

## Overview
The `RiskAssessmentEngine` identifies potential sales and technical roadblocks.

## Rule Logic
- **Budget Risk**: Increases by 30% if a high budget is recommended to a non-enterprise client.
- **Sales & Project Risk**: Increases by 10% if company size is unknown (indicating poor data quality).
- **Baselines**:
  - Technical Risk: 20%
  - Decision Delay: 30%
  - Competition Risk: 40%

## Outputs
A percentage rating for 6 specific risks, aggregated into an `overallRisk` percentage. Higher percentages indicate lower probability of closure.
