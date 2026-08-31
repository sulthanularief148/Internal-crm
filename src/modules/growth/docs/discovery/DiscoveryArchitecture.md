# Discovery Architecture

## Overview
The Lead Discovery Framework coordinates dynamic `Search Profiles` across multiple `Connectors`.

## Pipeline Flow
1. **Search Profile**: Defines the target (e.g. B2B Manufacturers in US).
2. **Discovery Job**: Created to execute the profile.
3. **Connector**: Pulled from `ConnectorRegistry` (e.g. GoogleMapsConnector).
4. **Discovery Pipeline**: Validates raw results, normalizes, detects duplicates.
5. **Growth Import Pipeline**: Responsible for database persistence. No connector ever creates database records directly.
