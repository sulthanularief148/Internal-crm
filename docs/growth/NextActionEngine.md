# Next Action Engine

## Overview
The `NextActionEngine` prescribes the immediate next step for the sales team.

## Rule Logic
- **High Priority**: Score Priority High → Next Action: `Call`. Deadline: 1 Day. Reason: Immediate outreach required.
- **Medium Priority**: Score Priority Medium → Next Action: `Email`. Deadline: 3 Days. Reason: Standard nurturing.
- **Low Priority**: Score Priority Low → Next Action: `Nurture`. Deadline: 14 Days.

## Outputs
`NextActionDTO` stored in `growth_next_actions` to feed standard CRM task managers.
