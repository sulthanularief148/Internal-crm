# Repository Architecture

Repositories handle all SQL and database interactions. Engines must not use raw SQL.
Each entity (ScanJob, Result, Findings, Metadata) has an isolated Repository ensuring single responsibility.
