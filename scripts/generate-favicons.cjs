const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const publicDir = path.join(__dirname, '..', 'public');
const svgPath = path.join(publicDir, 'icon.svg');

async function generate() {
  console.log('Generating favicons and touch icons...');

  if (!fs.existsSync(svgPath)) {
    console.error('Source icon.svg not found!');
    process.exit(1);
  }

  // 1. Generate favicon.ico (48x48)
  await sharp(svgPath)
    .resize(48, 48)
    .png()
    .toFile(path.join(publicDir, 'favicon.ico'));
  console.log('✔ Generated public/favicon.ico (48x48)');

  // 2. Generate icon.png (192x192)
  await sharp(svgPath)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon.png'));
  console.log('✔ Generated public/icon.png (192x192)');

  // 3. Generate apple-touch-icon.png (180x180)
  await sharp(svgPath)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('✔ Generated public/apple-touch-icon.png (180x180)');

  console.log('All icons generated successfully!');
}

generate().catch(err => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
