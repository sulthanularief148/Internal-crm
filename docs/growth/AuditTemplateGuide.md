# Audit Template Guide

## Themes
The `PdfTemplateEngine` supports three CSS profiles:

1. **Light Theme**: The default mode. High contrast for screen reading.
2. **Dark Theme**: For tech-savvy clients or modern presentations.
3. **Print Theme**: Removes backgrounds, ensures high contrast on physical paper, forces `@page` margins for A4 size.

## Customization
To customize templates, add classes inside `PdfTemplateEngine.ts`. The HTML output is intended to be passed to a headless browser (like Puppeteer) which will render the DOM to PDF format exactly as specified.
