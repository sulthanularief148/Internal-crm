# CSV Connector

The `CSVConnector` processes bulk data files uploaded by users.

## Features
- Provides mapping for arbitrary CSV headers to the standard `IConnectorResult`.
- Runs incoming rows through the `NormalizationEngine`.
- Checks for duplicates via the `DuplicateDetectionEngine`.
- Returns an import summary containing `imported`, `errors`, and `duplicates`.
