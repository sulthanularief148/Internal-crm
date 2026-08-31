# Timeline Engine

## Overview
The `TimelineEstimationEngine` provides duration and team size estimates for recommended service packages.

## Rule Logic
1. **Category Base Values**:
   - Enterprise Software: +12 Weeks, Team Size 4
   - Web Development: +4 Weeks, Team Size 2
   - Default: +2 Weeks
2. **Project Sizing**:
   - Small: <= 4 Weeks
   - Medium: 5-12 Weeks
   - Large: 13-24 Weeks
   - Enterprise: > 24 Weeks

## Outputs
Returns `TimelineEstimateDTO` containing calculated weeks, team size, and project size string.
