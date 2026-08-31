# Monitoring Guide

## Overview
Monitoring for the Discovery Pipeline is handled via the `DiscoveryTimelineEngine` and `DiscoveryExecutionSummaryEngine`.

## Key Performance Indicators (KPIs)
- **Execution Time**: The total time from `Created` to `Completed`.
- **Success/Failure %**: Ratio of completed jobs vs failed jobs.
- **Import Success %**: Ratio of records successfully added to CRM vs total found.

## Tools
The `DiscoveryExecutionDashboard` provides a CEO-level view of these KPIs in real-time.
