// Generates Qrator app icons from the brand mark (Orb + YouTube badge).
// Run: node scripts/make-icons.js
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ASSETS = path.join(__dirname, '..', 'assets');

const defs = `
  <defs>
    <radialGradient id="bg" cx="50%" cy="34%" r="78%">
      <stop offset="0%" stop-color="#F4EEE2"/>
      <stop offset="56%" stop-color="#E7DECF"/>
      <stop offset="100%" stop-color="#D8CEBB"/>
    </radialGradient>
    <radialGradient id="glow" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#E9D9C0"/>
      <stop offset="36%" stop-color="#C49A6C"/>
      <stop offset="66%" stop-color="#6F4D38"/>
      <stop offset="100%" stop-color="#25344F"/>
    </radialGradient>
    <radialGradient id="sphere" cx="35%" cy="28%" r="78%">
      <stop offset="0%" stop-color="#F0E2CC"/>
      <stop offset="30%" stop-color="#D5B893"/>
      <stop offset="56%" stop-color="#9A6A4B"/>
      <stop offset="80%" stop-color="#4A3A45"/>
      <stop offset="100%" stop-color="#25344F"/>
    </radialGradient>
    <radialGradient id="spec" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFFAF2" stop-opacity="0.95"/>
      <stop offset="70%" stop-color="#FFFAF2" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

// Draw the orb + youtube badge around center (cx,cy) with orb radius r.
function mark(cx, cy, r) {
  const glowR = r * 1.24;
  const specCx = cx - r * 0.38;
  const specCy = cy - r * 0.5;
  const specR = r * 0.3;
  // badge sits over the lower-right of the orb
  const bx = cx + r * 0.62;
  const by = cy + r * 0.62;
  const bs = r * 0.86; // badge size
  const half = bs / 2;
  const inset = bs * 0.06;
  const triL = bx - bs * 0.16;
  const triT = by - bs * 0.22;
  const triB = by + bs * 0.22;
  const triR = bx + bs * 0.24;
  return `
    <circle cx="${cx}" cy="${cy}" r="${glowR}" fill="url(#glow)" opacity="0.55"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#sphere)"/>
    <ellipse cx="${specCx}" cy="${specCy}" rx="${specR}" ry="${specR * 0.9}" fill="url(#spec)"/>
    <rect x="${bx - half}" y="${by - half}" width="${bs}" height="${bs}" rx="${bs * 0.3}" fill="#F2EBDF"/>
    <rect x="${bx - half + inset}" y="${by - half + inset}" width="${bs - inset * 2}" height="${bs - inset * 2}" rx="${bs * 0.26}" fill="#632024"/>
    <path d="M ${triL} ${triT} L ${triR} ${by} L ${triL} ${triB} Z" fill="#F2EBDF"/>`;
}

// Icon — transparent background, just the orb mark (no backing square)
const iconSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${defs}
  ${mark(496, 478, 300)}
</svg>`;

// Android adaptive foreground — transparent, content inside the safe zone (smaller)
const adaptiveSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${defs}
  ${mark(498, 486, 210)}
</svg>`;

async function run() {
  await sharp(Buffer.from(iconSvg)).png().toFile(path.join(ASSETS, 'icon.png'));
  await sharp(Buffer.from(adaptiveSvg)).png().toFile(path.join(ASSETS, 'adaptive-icon.png'));
  await sharp(Buffer.from(iconSvg)).resize(256, 256).png().toFile(path.join(ASSETS, 'favicon.png'));
  // splash image used by expo-splash-screen (transparent mark, OS shows it briefly)
  await sharp(Buffer.from(adaptiveSvg)).resize(512, 512).png().toFile(path.join(ASSETS, 'splash-icon.png'));
  console.log('Wrote icon.png, adaptive-icon.png, favicon.png, splash-icon.png to', ASSETS);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
