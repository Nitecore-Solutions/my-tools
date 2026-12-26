'use strict';

// Generates Nitecore Studio brand artwork (app icon + Play Store assets) with sharp/SVG.
// Run from backend/: node scripts/generate-brand-assets.js

const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..', '..');
const PLAY = path.join(ROOT, 'play-store');
fs.mkdirSync(PLAY, { recursive: true });

const iconSvg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="55%" stop-color="#6366F1"/>
      <stop offset="100%" stop-color="#312E81"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="46%" r="46%">
      <stop offset="0%" stop-color="#A5B4FC" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#A5B4FC" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mono" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#E0E7FF"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <circle cx="512" cy="470" r="380" fill="url(#glow)"/>
  <circle cx="512" cy="512" r="330" fill="none" stroke="#FFFFFF" stroke-opacity="0.10" stroke-width="6"/>
  <circle cx="512" cy="512" r="268" fill="none" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="3"/>
  <!-- Geometric N monogram, kept inside Android adaptive icon safe zone -->
  <path d="M338 722 L338 302 L428 302 L596 548 L596 302 L686 302 L686 722 L596 722 L428 476 L428 722 Z" fill="url(#mono)"/>
  <circle cx="512" cy="512" r="18" fill="#FACC15"/>
  <rect x="404" y="790" width="216" height="8" rx="4" fill="#FACC15" fill-opacity="0.9"/>
</svg>`;

const featureSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1E1B4B"/>
      <stop offset="52%" stop-color="#4F46E5"/>
      <stop offset="100%" stop-color="#7C3AED"/>
    </linearGradient>
    <radialGradient id="glow" cx="78%" cy="46%" r="48%">
      <stop offset="0%" stop-color="#C7D2FE" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#C7D2FE" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mono" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#E0E7FF"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <rect width="1024" height="500" fill="url(#glow)"/>
  <!-- subtle grid -->
  <g stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1">
    ${Array.from({ length: 20 }, (_, i) => `<line x1="${i * 56}" y1="0" x2="${i * 56}" y2="500"/>`).join('')}
    ${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${i * 56}" x2="1024" y2="${i * 56}"/>`).join('')}
  </g>
  <!-- floating tool cards on right -->
  <g transform="translate(730,78) rotate(8)">
    <rect width="190" height="230" rx="20" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="22" y="24" width="146" height="112" rx="12" fill="#E0E7FF" fill-opacity="0.85"/>
    <circle cx="68" cy="66" r="16" fill="#FACC15"/>
    <path d="M30 128 L80 82 L114 112 L138 94 L160 128 Z" fill="#6366F1"/>
    <rect x="22" y="154" width="112" height="12" rx="6" fill="#FFFFFF" fill-opacity="0.8"/>
    <rect x="22" y="178" width="82" height="10" rx="5" fill="#FFFFFF" fill-opacity="0.5"/>
  </g>
  <g transform="translate(828,236) rotate(-7)">
    <rect width="150" height="190" rx="18" fill="#FFFFFF" fill-opacity="0.92"/>
    <rect x="20" y="20" width="110" height="14" rx="4" fill="#4F46E5"/>
    <rect x="20" y="50" width="110" height="8" rx="4" fill="#CBD5E1"/>
    <rect x="20" y="68" width="92" height="8" rx="4" fill="#CBD5E1"/>
    <rect x="20" y="86" width="104" height="8" rx="4" fill="#CBD5E1"/>
    <rect x="20" y="112" width="110" height="8" rx="4" fill="#CBD5E1"/>
    <rect x="20" y="130" width="76" height="8" rx="4" fill="#CBD5E1"/>
    <rect x="20" y="152" width="60" height="18" rx="6" fill="#22C55E"/>
  </g>
  <!-- app mark -->
  <g transform="translate(56,160) scale(0.19)">
    <rect width="1024" height="1024" rx="220" fill="#FFFFFF" fill-opacity="0.14" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="16"/>
    <path d="M338 722 L338 302 L428 302 L596 548 L596 302 L686 302 L686 722 L596 722 L428 476 L428 722 Z" fill="url(#mono)"/>
    <circle cx="512" cy="512" r="18" fill="#FACC15"/>
  </g>
  <!-- typography -->
  <text x="270" y="224" font-family="Arial, Helvetica, sans-serif" font-size="62" font-weight="bold" fill="#FFFFFF" letter-spacing="2">NITECORE</text>
  <text x="270" y="292" font-family="Arial, Helvetica, sans-serif" font-size="62" font-weight="bold" fill="#FACC15" letter-spacing="2">STUDIO</text>
  <text x="272" y="342" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#E0E7EB">Photo · Signature · Document Tools</text>
  <g font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="bold" fill="#FFFFFF">
    <rect x="270" y="380" width="118" height="36" rx="18" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="0.35"/>
    <text x="292" y="403">26 TOOLS</text>
    <rect x="400" y="380" width="132" height="36" rx="18" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="0.35"/>
    <text x="420" y="403">FAST &amp; FREE</text>
    <rect x="544" y="380" width="144" height="36" rx="18" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="0.35"/>
    <text x="564" y="403">ALL-IN-ONE</text>
  </g>
  <text x="56" y="462" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#C7D2FE" letter-spacing="3">NITECORE SOLUTIONS</text>
</svg>`;

async function main() {
  const icon1024 = Buffer.from(iconSvg(1024));
  await sharp(icon1024).png().toFile(path.join(ROOT, 'mobile', 'assets', 'tools', 'logo.png'));
  await sharp(icon1024).resize(1024, 1024).png().toFile(path.join(PLAY, 'app-icon-1024.png'));
  await sharp(icon1024).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(PLAY, 'app-icon-512.png'));
  await sharp(Buffer.from(featureSvg)).png().toFile(path.join(PLAY, 'feature-graphic.png'));
  console.log('Generated:');
  for (const f of [
    path.join(ROOT, 'mobile', 'assets', 'tools', 'logo.png'),
    path.join(PLAY, 'app-icon-1024.png'),
    path.join(PLAY, 'app-icon-512.png'),
    path.join(PLAY, 'feature-graphic.png'),
  ]) {
    const meta = await sharp(f).metadata();
    console.log(`  ${path.relative(ROOT, f)}  ${meta.width}x${meta.height}  ${meta.format}  (${fs.statSync(f).size} bytes)`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
