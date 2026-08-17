const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 850" width="600" height="850">
  <defs>
    <!-- Background White -->
    <rect id="bg" width="600" height="850" fill="#ffffff" />

    <!-- Red Suit Base Radial Gradient -->
    <radialGradient id="raimiRedGrad" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#f82d43"/>
      <stop offset="50%" stop-color="#d6112a"/>
      <stop offset="85%" stop-color="#a10519"/>
      <stop offset="100%" stop-color="#6b000b"/>
    </radialGradient>

    <!-- Metallic Silver Webbing Gradient -->
    <linearGradient id="silverWebGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="25%" stop-color="#e2e8f0"/>
      <stop offset="65%" stop-color="#a0aec0"/>
      <stop offset="100%" stop-color="#4a5568"/>
    </linearGradient>

    <!-- Metallic Silver Eye Frame -->
    <linearGradient id="silverEyeFrameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="35%" stop-color="#cbd5e1"/>
      <stop offset="75%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>

    <!-- White Mesh Lens Gradient -->
    <linearGradient id="whiteLensGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="80%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>

    <!-- Honeycomb Suit Fabric Pattern -->
    <pattern id="honeycombPattern" width="10" height="16" patternUnits="userSpaceOnUse">
      <path d="M 5 0 L 10 3 L 10 9 L 5 12 L 0 9 L 0 3 Z" fill="none" stroke="#000000" stroke-width="0.9" opacity="0.22"/>
    </pattern>

    <!-- Drop Shadow for 3D Raised Webbing -->
    <filter id="webShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="1.5" dy="2.5" stdDeviation="1.8" flood-color="#000000" flood-opacity="0.85"/>
    </filter>

    <!-- Eye Frame Drop Shadow -->
    <filter id="eyeShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="3" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.9"/>
    </filter>
  </defs>

  <!-- White Background Container -->
  <rect width="600" height="850" fill="#ffffff" />

  <!-- Mask Main Silhouette Path -->
  <!-- Center: (300, 425), Top: 300, 50, Bottom: 300, 790, Left: 50, 380, Right: 550, 380 -->
  <path id="maskShape" d="M 300,50 
           C 475,50 545,160 550,370 
           C 555,570 480,750 300,790 
           C 120,750 45,570 50,370 
           C 55,160 125,50 300,50 Z" 
        fill="url(#raimiRedGrad)" stroke="#6b000b" stroke-width="4"/>

  <!-- Fabric Honeycomb Overlay -->
  <path d="M 300,50 
           C 475,50 545,160 550,370 
           C 555,570 480,750 300,790 
           C 120,750 45,570 50,370 
           C 55,160 125,50 300,50 Z" 
        fill="url(#honeycombPattern)"/>

  <!-- Curved Copyright Text along Lower-Left Border -->
  <path id="copyrightPath" d="M 105,530 C 128,630 185,715 255,752" fill="none" stroke="none" />
  <text font-family="Arial, Helvetica, sans-serif" font-size="10.5" font-weight="bold" fill="#3a3f4d" opacity="0.85">
    <textPath href="#copyrightPath" startOffset="0%">
      © 2002 Columbia Pictures Industries, Inc. All Rights Reserved. Spider-Man, the Character: TM &amp; © 2002 Marvel.
    </textPath>
  </text>

  <!-- 3D Silver Web Lines (Center Hub at Nose Bridge: 300, 420) -->
  <g stroke="url(#silverWebGrad)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#webShadow)">
    <!-- 16 Radial Spokes -->
    <line x1="300" y1="420" x2="300" y2="52"/>
    <line x1="300" y1="420" x2="395" y2="65"/>
    <line x1="300" y1="420" x2="475" y2="120"/>
    <line x1="300" y1="420" x2="532" y2="220"/>
    <line x1="300" y1="420" x2="550" y2="350"/>
    <line x1="300" y1="420" x2="530" y2="490"/>
    <line x1="300" y1="420" x2="465" y2="620"/>
    <line x1="300" y1="420" x2="375" y2="725"/>
    <line x1="300" y1="420" x2="300" y2="788"/>
    <line x1="300" y1="420" x2="225" y2="725"/>
    <line x1="300" y1="420" x2="135" y2="620"/>
    <line x1="300" y1="420" x2="70" y2="490"/>
    <line x1="300" y1="420" x2="50" y2="350"/>
    <line x1="300" y1="420" x2="68" y2="220"/>
    <line x1="300" y1="420" x2="125" y2="120"/>
    <line x1="300" y1="420" x2="205" y2="65"/>

    <!-- Concentric Web Loop 1 (Innermost around nose) -->
    <path d="M 260,395 Q 300,375 340,395 Q 355,420 340,445 Q 300,465 260,445 Q 245,420 260,395 Z" fill="none"/>
    
    <!-- Concentric Web Loop 2 -->
    <path d="M 210,355 Q 300,315 390,355 Q 415,420 390,485 Q 300,525 210,485 Q 185,420 210,355 Z" fill="none"/>

    <!-- Concentric Web Loop 3 -->
    <path d="M 150,285 Q 300,225 450,285 Q 485,420 450,555 Q 300,615 150,555 Q 115,420 150,285 Z" fill="none"/>

    <!-- Concentric Web Loop 4 (Outermost) -->
    <path d="M 88,185 Q 300,115 512,185 Q 542,420 512,655 Q 300,725 88,655 Q 58,420 88,185 Z" fill="none"/>
  </g>

  <!-- Left Spider Eye Lens (Tobey Maguire Raimi Angular Rim) -->
  <g filter="url(#eyeShadow)">
    <!-- Outer Black Frame -->
    <path d="M 105,310 Q 225,240 278,390 Q 200,490 98,420 Q 80,365 105,310 Z" fill="#090d16" stroke="#000000" stroke-width="5"/>
    <!-- Inner Metallic Silver Frame -->
    <path d="M 112,318 Q 220,252 270,386 Q 196,480 106,412 Q 90,362 112,318 Z" fill="url(#silverEyeFrameGrad)"/>
    <!-- Solid White Lens Center -->
    <path d="M 122,328 Q 215,268 260,382 Q 192,468 116,404 Q 102,360 122,328 Z" fill="url(#whiteLensGrad)"/>
    <!-- Lens Texture Overlay -->
    <path d="M 122,328 Q 215,268 260,382 Q 192,468 116,404 Q 102,360 122,328 Z" fill="url(#honeycombPattern)" opacity="0.25"/>
  </g>

  <!-- Right Spider Eye Lens -->
  <g filter="url(#eyeShadow)">
    <!-- Outer Black Frame -->
    <path d="M 495,310 Q 375,240 322,390 Q 400,490 502,420 Q 520,365 495,310 Z" fill="#090d16" stroke="#000000" stroke-width="5"/>
    <!-- Inner Metallic Silver Frame -->
    <path d="M 488,318 Q 380,252 330,386 Q 404,480 494,412 Q 510,362 488,318 Z" fill="url(#silverEyeFrameGrad)"/>
    <!-- Solid White Lens Center -->
    <path d="M 478,328 Q 385,268 340,382 Q 408,468 484,404 Q 498,360 478,328 Z" fill="url(#whiteLensGrad)"/>
    <!-- Lens Texture Overlay -->
    <path d="M 478,328 Q 385,268 340,382 Q 408,468 484,404 Q 498,360 478,328 Z" fill="url(#honeycombPattern)" opacity="0.25"/>
  </g>
</svg>
`;

const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 1. Write SVG
const svgPath = path.join(publicDir, 'spiderman-mask.svg');
fs.writeFileSync(svgPath, svgContent, 'utf8');
console.log('Saved /public/spiderman-mask.svg');

// 2. Convert SVG to PNG using sharp
const pngPath = path.join(publicDir, 'spiderman-mask.png');
sharp(Buffer.from(svgContent))
  .resize(1200, 1700)
  .png({ quality: 100 })
  .toFile(pngPath)
  .then(() => {
    console.log('Saved high-res /public/spiderman-mask.png');
  })
  .catch((err) => {
    console.error('Error rendering PNG:', err);
  });
