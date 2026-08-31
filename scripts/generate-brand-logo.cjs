const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Define the square SVG (200x200 viewBox) with centered monogram paths and the brand gradient
const svgContent = `<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Brand Blue to Violet Gradient -->
    <linearGradient id="brand-grad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2563eb" />
      <stop offset="100%" stop-color="#8b5cf6" />
    </linearGradient>
  </defs>
  
  <!-- Centered group offset by (5, 45) to fit 190x110 bounding box perfectly -->
  <g transform="translate(5, 45)">
    <!-- Path 1 (Center-right wing) -->
    <path d="M78.9134 19.6679C80.6526 22.4505 82.4613 25.1983 84.1308 28.0157C84.7048 28.9635 85.4961 28.7722 86.2787 28.7722H124.435C124.661 29.294 124.305 29.5722 124.122 29.8592C120.226 36.0853 116.296 42.2853 112.426 48.5288C112.221 48.9085 111.904 49.2166 111.519 49.4123C111.134 49.608 110.698 49.682 110.27 49.6244C106.366 49.5722 102.444 49.6244 98.2439 49.6244L105.913 61.1983L126.618 92.3548C127.07 93.0418 127.557 93.5722 126.948 94.5287C123.713 99.5983 120.557 104.711 117.226 110.033L44.1309 0.207031H143.661C143.922 0.615727 143.453 0.920077 143.235 1.25921C139.757 6.70268 136.279 12.1201 132.844 17.5983C132.588 18.089 132.191 18.4924 131.705 18.7572C131.219 19.0219 130.665 19.1361 130.113 19.0853C113.882 19.0389 97.6497 19.0389 81.4178 19.0853C80.7308 19.0853 80.0439 19.1809 79.3569 19.2331C78.983 19.1114 78.6961 19.1462 78.9134 19.6679Z" fill="url(#brand-grad)"/>
    
    <!-- Path 2 (Left wing) -->
    <path d="M0 0.0429688C6.53043 0.0429688 12.6609 0.0429688 18.7913 0.0429688C19.8348 0.0429688 20.2087 0.669055 20.6696 1.34732L53.513 50.9125C59.1478 59.3995 64.7826 67.8893 70.4174 76.3821C70.7217 76.8429 70.8956 77.4342 71.6 77.6951L80.7304 64.1125C84.2521 69.1038 87.6869 73.9734 91.1652 78.8081C91.3516 79.0143 91.4547 79.2824 91.4547 79.5603C91.4547 79.8383 91.3516 80.1063 91.1652 80.3125C84.4956 90.1473 77.8348 99.9994 71.0174 110.086L0 0.0429688Z" fill="url(#brand-grad)"/>
    
    <!-- Path 3 (Right hook) -->
    <path d="M190 0.0394193C169.86 30.1872 149.93 60.0394 129.852 90.0481C127.4 86.2307 125.06 82.5959 122.73 78.9437C121.747 77.3959 120.034 75.822 120.043 74.2742C120.052 72.7264 121.782 71.1785 122.808 69.6394C137.695 46.9206 152.573 24.1988 167.443 1.4742C167.705 0.987665 168.104 0.589359 168.592 0.329413C169.079 0.0694662 169.632 -0.0405059 170.182 0.0133334C176.634 0.074203 183.095 0.0394193 190 0.0394193Z" fill="url(#brand-grad)"/>
  </g>
</svg>`;

const outputPath = path.join(__dirname, '..', 'public', 'webfarm-brand-icon.png');

console.log('Rendering square brand icon to PNG format...');

sharp(Buffer.from(svgContent))
  .resize(800, 800)
  .png({ compressionLevel: 9, quality: 100 })
  .toFile(outputPath)
  .then((info) => {
    console.log(`✅ Successfully generated: ${outputPath}`);
    console.log(`Dimensions: ${info.width}x${info.height}px`);
    console.log(`File size: ${info.size} bytes`);
  })
  .catch((err) => {
    console.error('⨯ Failed to generate PNG logo:', err);
    process.exit(1);
  });
