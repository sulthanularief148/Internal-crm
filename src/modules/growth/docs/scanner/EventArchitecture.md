# Event Architecture

The Scanner framework operates strictly via EventBus.

## Events emitted by Scanner Pipeline
- \`ScanStarted\`
- \`MetadataExtracted\`
- \`TechnologyDetected\`
- \`HealthCalculated\`
- \`StatisticsCalculated\`
- \`ScanCompleted\`
- \`ScanFailed\`

These events enable future AI, notification, and CRM sync listeners without coupling.
