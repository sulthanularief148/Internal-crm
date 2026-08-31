# Audit PDF Engine

The `PdfTemplateEngine` currently generates pure HTML strings. 
It supports dynamic string interpolation. 

## Integration
In future sprints, a Node.js microservice running Puppeteer will accept this HTML string via an API, render it headlessly, and return a Buffer/Stream of the actual PDF file.

## Assets
The `growth_audit_assets` table is designed to store the S3/GCS bucket URLs where the final PDFs will be hosted, allowing clients to download them seamlessly.
