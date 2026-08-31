const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Define common brand gradient & grid definitions
const svgDefs = `
  <defs>
    <!-- Brand Blue to Violet Gradient -->
    <linearGradient id="brand-grad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2563eb" />
      <stop offset="100%" stop-color="#8b5cf6" />
    </linearGradient>
    
    <!-- Background glows -->
    <radialGradient id="blue-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#2563eb" stop-opacity="0.12" />
      <stop offset="100%" stop-color="#2563eb" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="violet-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0" />
    </radialGradient>
    
    <!-- Subtle CAD Grid -->
    <pattern id="cad-grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255, 255, 255, 0.015)" stroke-width="1" />
    </pattern>
  </defs>
`;

// Monogram paths translated to be inserted anywhere
const monogramGroup = `
  <!-- Monogram vector paths (190x110 bounding box) -->
  <g>
    <!-- Path 1 (Center-right wing) -->
    <path d="M78.9134 19.6679C80.6526 22.4505 82.4613 25.1983 84.1308 28.0157C84.7048 28.9635 85.4961 28.7722 86.2787 28.7722H124.435C124.661 29.294 124.305 29.5722 124.122 29.8592C120.226 36.0853 116.296 42.2853 112.426 48.5288C112.221 48.9085 111.904 49.2166 111.519 49.4123C111.134 49.608 110.698 49.682 110.27 49.6244C106.366 49.5722 102.444 49.6244 98.2439 49.6244L105.913 61.1983L126.618 92.3548C127.07 93.0418 127.557 93.5722 126.948 94.5287C123.713 99.5983 120.557 104.711 117.226 110.033L44.1309 0.207031H143.661C143.922 0.615727 143.453 0.920077 143.235 1.25921C139.757 6.70268 136.279 12.1201 132.844 17.5983C132.588 18.089 132.191 18.4924 131.705 18.7572C131.219 19.0219 130.665 19.1361 130.113 19.0853C113.882 19.0389 97.6497 19.0389 81.4178 19.0853C80.7308 19.0853 80.0439 19.1809 79.3569 19.2331C78.983 19.1114 78.6961 19.1462 78.9134 19.6679Z" fill="url(#brand-grad)"/>
    <!-- Path 2 (Left wing) -->
    <path d="M0 0.0429688C6.53043 0.0429688 12.6609 0.0429688 18.7913 0.0429688C19.8348 0.0429688 20.2087 0.669055 20.6696 1.34732L53.513 50.9125C59.1478 59.3995 64.7826 67.8893 70.4174 76.3821C70.7217 76.8429 70.8956 77.4342 71.6 77.6951L80.7304 64.1125C84.2521 69.1038 87.6869 73.9734 91.1652 78.8081C91.3516 79.0143 91.4547 79.2824 91.4547 79.5603C91.4547 79.8383 91.3516 80.1063 91.1652 80.3125C84.4956 90.1473 77.8348 99.9994 71.0174 110.086L0 0.0429688Z" fill="url(#brand-grad)"/>
    <!-- Path 3 (Right hook) -->
    <path d="M190 0.0394193C169.86 30.1872 149.93 60.0394 129.852 90.0481C127.4 86.2307 125.06 82.5959 122.73 78.9437C121.747 77.3959 120.034 75.822 120.043 74.2742C120.052 72.7264 121.782 71.1785 122.808 69.6394C137.695 46.9206 152.573 24.1988 167.443 1.4742C167.705 0.987665 168.104 0.589359 168.592 0.329413C169.079 0.0694662 169.632 -0.0405059 170.182 0.0133334C176.634 0.074203 183.095 0.0394193 190 0.0394193Z" fill="url(#brand-grad)"/>
  </g>
`;

// ─── 1. Google Business Profile Cover Image (1080x608, 16:9 aspect) ──────
const gbpCoverSvg = `
<svg width="1080" height="608" viewBox="0 0 1080 608" fill="none" xmlns="http://www.w3.org/2000/svg">
  ${svgDefs}
  
  <!-- Solid Dark background -->
  <rect width="1080" height="608" fill="#050816" />
  
  <!-- Background Ambient Glows -->
  <circle cx="340" cy="304" r="500" fill="url(#blue-glow)" />
  <circle cx="740" cy="304" r="500" fill="url(#violet-glow)" />
  
  <!-- CAD Grid Overlay -->
  <rect width="1080" height="608" fill="url(#cad-grid)" />
  
  <!-- Center Monogram (Offset to center 190x110 bounding box at Y=150) -->
  <g transform="translate(445, 150)">
    ${monogramGroup}
  </g>
  
  <!-- Core brand copy -->
  <text x="540" y="340" fill="#ffffff" font-size="44" font-weight="900" font-family="Space Grotesk, sans-serif" letter-spacing="8" text-anchor="middle">WEBFARM</text>
  <text x="540" y="380" fill="#2563eb" font-size="16" font-weight="900" font-family="JetBrains Mono, monospace" letter-spacing="12" text-anchor="middle">TECHNOLOGY</text>
  
  <!-- Divider -->
  <line x1="440" y1="420" x2="640" y2="420" stroke="rgba(255, 255, 255, 0.08)" stroke-width="1.5" />
  
  <!-- Tagline text -->
  <text x="540" y="460" fill="#94a3b8" font-size="18" font-weight="600" font-family="Inter, sans-serif" letter-spacing="1.5" text-anchor="middle">Enterprise Product Engineering</text>
  <text x="540" y="495" fill="#64748b" font-size="13" font-weight="500" font-family="Inter, sans-serif" text-anchor="middle">We don't just build websites. We engineer secure, high-performance business systems</text>
  <text x="540" y="520" fill="#64748b" font-size="13" font-weight="500" font-family="Inter, sans-serif" text-anchor="middle">to automate operations and scale your growth.</text>
</svg>
`;

// ─── 2. LinkedIn Company Banner (1584x396, 4:1 aspect) ────────────────
const linkedinBannerSvg = `
<svg width="1584" height="396" viewBox="0 0 1584 396" fill="none" xmlns="http://www.w3.org/2000/svg">
  ${svgDefs}
  
  <!-- Solid Dark background -->
  <rect width="1584" height="396" fill="#050816" />
  
  <!-- Center-Right Ambient Glows (Shifted away from avatar overlap) -->
  <circle cx="650" cy="198" r="450" fill="url(#blue-glow)" />
  <circle cx="1050" cy="198" r="450" fill="url(#violet-glow)" />
  
  <!-- CAD Grid Overlay -->
  <rect width="1584" height="396" fill="url(#cad-grid)" />
  
  <!-- Shifted Brand Stack (starts at x=450 to clear LinkedIn avatar overlap) -->
  <g transform="translate(450, 65)">
    <!-- Scaled Monogram (0.6x scale: 190x110 becomes 114x66) -->
    <g transform="translate(0, 10) scale(0.6)">
      ${monogramGroup}
    </g>
    
    <!-- Text stack next to monogram -->
    <text x="140" y="55" fill="#ffffff" font-size="44" font-weight="900" font-family="Space Grotesk, sans-serif" letter-spacing="1">WebFarm <tspan fill="#2563eb">Technology</tspan></text>
    
    <!-- Slogan text -->
    <text x="0" y="120" fill="#e2e8f0" font-size="18" font-weight="700" font-family="Inter, sans-serif">We don't just build software.</text>
    <text x="0" y="145" fill="#94a3b8" font-size="15" font-weight="500" font-family="Inter, sans-serif">We engineer secure, high-performance business systems to automate operations &amp; scale your growth.</text>
    
    <!-- Professional Business Development Content / Sub-tagline -->
    <text x="0" y="172" fill="#8b5cf6" font-size="10.5" font-weight="900" font-family="JetBrains Mono, monospace" letter-spacing="2.5">ENTERPRISE CONSULTING • CUSTOM SYSTEM INTEGRATION • STARTUP DESIGN PARTNER</text>
    
    <!-- Contact Info Glassmorphic Pill -->
    <g transform="translate(0, 195)">
      <!-- Pill box -->
      <rect width="780" height="52" rx="26" fill="rgba(255, 255, 255, 0.02)" stroke="rgba(255, 255, 255, 0.06)" stroke-width="1.2" />
      
      <!-- Email -->
      <text x="40" y="31" fill="#8b5cf6" font-size="10" font-weight="900" font-family="JetBrains Mono, monospace" letter-spacing="1">EMAIL:</text>
      <text x="90" y="31" fill="#ffffff" font-size="12" font-weight="700" font-family="Inter, sans-serif">hello@webfarmtech.com</text>
      
      <!-- Divider 1 -->
      <line x1="280" y1="16" x2="280" y2="36" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1" />
      
      <!-- Web -->
      <text x="310" y="31" fill="#8b5cf6" font-size="10" font-weight="900" font-family="JetBrains Mono, monospace" letter-spacing="1">WEB:</text>
      <text x="350" y="31" fill="#ffffff" font-size="12" font-weight="700" font-family="Inter, sans-serif">www.webfarmtech.com</text>
      
      <!-- Divider 2 -->
      <line x1="520" y1="16" x2="520" y2="36" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1" />
      
      <!-- Call/WhatsApp -->
      <text x="550" y="31" fill="#8b5cf6" font-size="10" font-weight="900" font-family="JetBrains Mono, monospace" letter-spacing="1">CALL:</text>
      <text x="590" y="31" fill="#ffffff" font-size="12" font-weight="700" font-family="Inter, sans-serif">+91 9659051798</text>
    </g>
  </g>
  
  <!-- Right-aligned Constellation Network Overlay -->
  <g transform="translate(1180, 50)" opacity="0.3">
    <g stroke="url(#brand-grad)" stroke-width="1" stroke-opacity="0.4">
      <line x1="60" y1="60" x2="160" y2="30" />
      <line x1="160" y1="30" x2="240" y2="100" />
      <line x1="60" y1="60" x2="120" y2="150" />
      <line x1="120" y1="150" x2="240" y2="100" />
      <line x1="120" y1="150" x2="200" y2="220" />
      <line x1="200" y1="220" x2="300" y2="170" />
      <line x1="240" y1="100" x2="300" y2="170" />
    </g>
    <circle cx="60" cy="60" r="3.5" fill="#2563eb" />
    <circle cx="160" cy="30" r="4.5" fill="#8b5cf6" />
    <circle cx="240" cy="100" r="3" fill="#06b6d4" />
    <circle cx="120" cy="150" r="4" fill="#8b5cf6" />
    <circle cx="200" cy="220" r="4.5" fill="#06b6d4" />
    <circle cx="300" cy="170" r="3.5" fill="#2563eb" />
  </g>
</svg>
`;

const publicDir = path.join(__dirname, '..', 'public');
const gbpPath = path.join(publicDir, 'webfarm-gbp-cover.png');
const liPath = path.join(publicDir, 'webfarm-linkedin-banner.png');

console.log('Generating premium corporate banners to PNG format...');

// Render Google Business Profile Cover
sharp(Buffer.from(gbpCoverSvg))
  .png({ compressionLevel: 9, quality: 100 })
  .toFile(gbpPath)
  .then((info) => {
    console.log(`✅ Generated GBP Cover: ${gbpPath} (${info.size} bytes)`);
  })
  .catch((err) => {
    console.error('⨯ Failed to generate GBP Cover:', err);
  });

// Render LinkedIn Banner
sharp(Buffer.from(linkedinBannerSvg))
  .png({ compressionLevel: 9, quality: 100 })
  .toFile(liPath)
  .then((info) => {
    console.log(`✅ Generated LinkedIn Banner: ${liPath} (${info.size} bytes)`);
  })
  .catch((err) => {
    console.error('⨯ Failed to generate LinkedIn Banner:', err);
  });
