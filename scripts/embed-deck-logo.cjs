const fs = require("fs");
const path = require("path");

const destDir = "D:\\webfarm-technology\\webfarm-standard\\zeko-proposal";

// Read base64 encoded images
const logoWhiteB64 = Buffer.from(fs.readFileSync("D:\\webfarm-technology\\public\\logo-white.svg")).toString("base64");
const founderB64 = Buffer.from(fs.readFileSync("D:\\webfarm-technology\\public\\sulthanul-arief.jpg")).toString("base64");

const logoWhiteSrc = `data:image/svg+xml;base64,${logoWhiteB64}`;
const founderSrc = `data:image/jpeg;base64,${founderB64}`;

// Read the existing pitch deck HTML
let html = fs.readFileSync(path.join(destDir, "Zeko-Groups-Pitch-Deck.html"), "utf8");

// The pitch deck uses a text-based brand label currently. Let's inject a real logo image at the top-left.
// Replace the text brand label with an actual img tag
html = html.replace(
  `<div class="wf-brand">WebFarm Technology</div>`,
  `<div class="wf-brand"><img src="${logoWhiteSrc}" style="height:18px;object-fit:contain;display:block;" alt="WebFarm Technology"/></div>`
);

// Write updated pitch deck
const deckPath = path.join(destDir, "Zeko-Groups-Pitch-Deck.html");
fs.writeFileSync(deckPath, html, "utf8");
console.log("✅ Pitch deck updated with embedded logo:", deckPath);
