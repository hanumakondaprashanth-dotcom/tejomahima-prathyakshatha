import { Resvg } from '@resvg/resvg-js';
import fs from 'fs';
import path from 'path';

// Load fonts for crisp high-resolution text rendering
const teluguFont = fs.readFileSync('NotoSansTelugu.ttf');
const englishFont = fs.readFileSync('PlusJakartaSans.ttf');

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 2000" width="2000" height="2000">
  <defs>
    <!-- Rich Royal Navy & Imperial Blue Radial Gradient -->
    <radialGradient id="bgRoyal" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1e3a8a" />
      <stop offset="35%" stop-color="#172554" />
      <stop offset="65%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#020617" />
    </radialGradient>

    <!-- Center Divine Light Burst -->
    <radialGradient id="centerBurst" cx="50%" cy="46%" r="48%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
      <stop offset="18%" stop-color="#fef08a" stop-opacity="0.8" />
      <stop offset="42%" stop-color="#3b82f6" stop-opacity="0.35" />
      <stop offset="75%" stop-color="#1d4ed8" stop-opacity="0.1" />
      <stop offset="100%" stop-color="#020617" stop-opacity="0" />
    </radialGradient>

    <!-- 3D Metallic Gold Gradient -->
    <linearGradient id="gold3D" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="15%" stop-color="#fef08a" />
      <stop offset="35%" stop-color="#f59e0b" />
      <stop offset="58%" stop-color="#b45309" />
      <stop offset="80%" stop-color="#fbbf24" />
      <stop offset="92%" stop-color="#d97706" />
      <stop offset="100%" stop-color="#451a03" />
    </linearGradient>

    <!-- Shiny Light Gold Highlight Gradient -->
    <linearGradient id="goldHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="25%" stop-color="#fef08a" />
      <stop offset="65%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#92400e" />
    </linearGradient>

    <!-- Flame Glowing Gradient -->
    <radialGradient id="flameGlow" cx="50%" cy="75%" r="50%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="25%" stop-color="#fef08a" />
      <stop offset="55%" stop-color="#f97316" />
      <stop offset="85%" stop-color="#dc2626" />
      <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0" />
    </radialGradient>

    <!-- Soft Glow Filter -->
    <filter id="divineGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="14" result="blur" />
      <feComponentTransfer in="blur" result="boost">
        <feFuncA type="linear" slope="1.6" />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="boost" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Deep Drop Shadow Filter -->
    <filter id="heavyShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.9" />
    </filter>

    <!-- Text Curved Paths -->
    <!-- Telugu Curved Path (Under Bible) -->
    <path id="teluguArc" d="M 300,1360 A 720,720 0 0,0 1700,1360" fill="none" />
    <!-- English Curved Path (Along Outer Bottom Ring) -->
    <path id="englishArc" d="M 220,1470 A 850,850 0 0,0 1780,1470" fill="none" />
  </defs>

  <!-- 1. Background Canvas -->
  <rect width="2000" height="2000" fill="url(#bgRoyal)" />

  <!-- 2. Radiant Divine Light Rays -->
  <g opacity="0.4" stroke="url(#gold3D)" stroke-width="4">
    <line x1="1000" y1="940" x2="1000" y2="20" />
    <line x1="1000" y1="940" x2="1000" y2="1980" />
    <line x1="1000" y1="940" x2="20" y2="940" />
    <line x1="1000" y1="940" x2="1980" y2="940" />
    <line x1="1000" y1="940" x2="300" y2="240" />
    <line x1="1000" y1="940" x2="1700" y2="1640" />
    <line x1="1000" y1="940" x2="1700" y2="240" />
    <line x1="1000" y1="940" x2="300" y2="1640" />
    <line x1="1000" y1="940" x2="620" y2="80" />
    <line x1="1000" y1="940" x2="1380" y2="1800" />
    <line x1="1000" y1="940" x2="1380" y2="80" />
    <line x1="1000" y1="940" x2="620" y2="1800" />
    <line x1="1000" y1="940" x2="140" y2="560" />
    <line x1="1000" y1="940" x2="1860" y2="1320" />
    <line x1="1000" y1="940" x2="1860" y2="560" />
    <line x1="1000" y1="940" x2="140" y2="1320" />
  </g>

  <!-- 3. Central Divine Glow Burst -->
  <circle cx="1000" cy="940" r="880" fill="url(#centerBurst)" />

  <!-- 4. Outer Ornate Golden Frame -->
  <!-- Outer Beaded Edge -->
  <circle cx="1000" cy="1000" r="950" fill="none" stroke="url(#gold3D)" stroke-width="12" filter="url(#heavyShadow)" />
  <circle cx="1000" cy="1000" r="924" fill="none" stroke="#fef08a" stroke-width="6" stroke-dasharray="20 12" opacity="0.95" />

  <!-- Main Heavy Gold Frame Ring -->
  <circle cx="1000" cy="1000" r="880" fill="none" stroke="url(#gold3D)" stroke-width="56" filter="url(#heavyShadow)" />
  <circle cx="1000" cy="1000" r="848" fill="none" stroke="#fef08a" stroke-width="4" />
  <circle cx="1000" cy="1000" r="760" fill="none" stroke="url(#gold3D)" stroke-width="20" />

  <!-- Baroque Laurel Filigree & Leaf Ornaments -->
  <g fill="url(#gold3D)" filter="url(#divineGlow)">
    <!-- Top Crown Star -->
    <polygon points="1000,60 1015,95 1050,95 1022,116 1032,150 1000,128 968,150 978,116 950,95 985,95" />

    <!-- Leaf Ornaments along side borders -->
    <path d="M 250 720 C 210 600, 190 460, 250 340 C 270 400, 320 460, 290 560 C 270 620, 260 680, 250 720 Z" />
    <path d="M 220 840 C 170 740, 170 620, 210 520 C 240 570, 280 620, 260 700 Z" />
    <path d="M 1750 720 C 1790 600, 1810 460, 1750 340 C 1730 400, 1680 460, 1710 560 C 1730 620, 1740 680, 1750 720 Z" />
    <path d="M 1780 840 C 1830 740, 1830 620, 1790 520 C 1760 570, 1720 620, 1740 700 Z" />
  </g>

  <!-- ==================== EMBLEM SYMBOLS ==================== -->

  <!-- 5. TOP SYMBOL: Outstretched White Holy Spirit Dove -->
  <g filter="url(#divineGlow)">
    <!-- Divine Backlight Glow -->
    <ellipse cx="1000" cy="400" rx="320" ry="160" fill="#ffffff" opacity="0.5" />
    <ellipse cx="1000" cy="400" rx="200" ry="100" fill="#fef08a" opacity="0.75" />

    <!-- Left Wing Feathers -->
    <path d="M 1000 430 C 910 300, 690 170, 610 250 C 570 290, 650 360, 760 390 C 850 410, 930 420, 1000 430 Z" fill="#fef08a" opacity="0.9" />
    <path d="M 1000 420 C 900 280, 680 150, 600 230 C 630 190, 800 230, 900 310 C 950 356, 984 396, 1000 420 Z" fill="#ffffff" />
    <path d="M 950 380 C 860 276, 710 200, 640 264 C 696 244, 820 296, 896 356 Z" fill="#e0f2fe" />

    <!-- Right Wing Feathers -->
    <path d="M 1000 430 C 1090 300, 1310 170, 1390 250 C 1430 290, 1350 360, 1240 390 C 1150 410, 1070 420, 1000 430 Z" fill="#fef08a" opacity="0.9" />
    <path d="M 1000 420 C 1100 280, 1320 150, 1400 230 C 1370 190, 1200 230, 1100 310 C 1050 356, 1016 396, 1000 420 Z" fill="#ffffff" />
    <path d="M 1050 380 C 1140 276, 1290 200, 1360 264 C 1304 244, 1180 296, 1104 356 Z" fill="#e0f2fe" />

    <!-- Dove Tail Feathers -->
    <path d="M 964 444 L 1000 540 L 1036 444 Z" fill="#ffffff" />
    <path d="M 944 440 L 984 524 L 1000 444 Z" fill="#fef08a" />
    <path d="M 1056 440 L 1016 524 L 1000 444 Z" fill="#fef08a" />

    <!-- Dove Head & Body facing downwards -->
    <ellipse cx="1000" cy="410" rx="40" ry="60" fill="#ffffff" />
    <circle cx="1000" cy="364" r="28" fill="#ffffff" />
    <!-- Beak -->
    <polygon points="1000,392 988,410 1012,410" fill="#f59e0b" />
    <!-- Olive Branch -->
    <path d="M 1000 400 C 956 420, 930 400, 904 412" stroke="#16a34a" stroke-width="6" fill="none" />
    <circle cx="908" cy="408" r="7" fill="#22c55e" />
    <circle cx="932" cy="404" r="7" fill="#22c55e" />
  </g>

  <!-- 6. CENTER SYMBOL: Golden 7-Branch Menorah with 7 Burning Candle Flames -->
  <g filter="url(#divineGlow)" transform="translate(0, 20)">
    <!-- Menorah Central Column & Base -->
    <path d="M 916 940 L 1084 940 L 1052 876 L 1016 876 L 1016 650 L 1044 650 L 1044 620 L 956 620 L 956 650 L 984 650 L 984 876 L 948 876 Z" fill="url(#goldHighlight)" stroke="#ffffff" stroke-width="3" />

    <!-- 6 Curved Side Branches -->
    <path d="M 640 580 L 640 624 C 640 820, 960 844, 984 844 L 984 800 C 916 800, 696 756, 696 624 L 696 580 Z" fill="url(#goldHighlight)" stroke="#fef08a" stroke-width="2" />
    <path d="M 1360 580 L 1360 624 C 1360 820, 1040 844, 1016 844 L 1016 800 C 1084 800, 1304 756, 1304 624 L 1304 580 Z" fill="url(#goldHighlight)" stroke="#fef08a" stroke-width="2" />

    <path d="M 756 580 L 756 624 C 756 756, 960 776, 984 776 L 984 736 C 916 736, 808 704, 808 624 L 808 580 Z" fill="url(#goldHighlight)" stroke="#fef08a" stroke-width="2" />
    <path d="M 1244 580 L 1244 624 C 1244 756, 1040 776, 1016 776 L 1016 736 C 1084 736, 1192 704, 1192 624 L 1192 580 Z" fill="url(#goldHighlight)" stroke="#fef08a" stroke-width="2" />

    <path d="M 872 580 L 872 624 C 872 704, 960 716, 984 716 L 984 676 C 936 676, 916 664, 916 624 L 916 580 Z" fill="url(#goldHighlight)" stroke="#fef08a" stroke-width="2" />
    <path d="M 1128 580 L 1128 624 C 1128 704, 1040 716, 1016 716 L 1016 676 C 1064 676, 1084 664, 1084 624 L 1084 580 Z" fill="url(#goldHighlight)" stroke="#fef08a" stroke-width="2" />

    <!-- 7 Lamp Cups -->
    <g fill="url(#gold3D)" stroke="#ffffff" stroke-width="2">
      <path d="M 620 580 L 660 580 L 650 608 L 630 608 Z" />
      <path d="M 736 580 L 776 580 L 766 608 L 746 608 Z" />
      <path d="M 852 580 L 892 580 L 882 608 L 862 608 Z" />
      <path d="M 980 560 L 1020 560 L 1010 592 L 990 592 Z" />
      <path d="M 1108 580 L 1148 580 L 1138 608 L 1118 608 Z" />
      <path d="M 1224 580 L 1264 580 L 1254 608 L 1234 608 Z" />
      <path d="M 1340 580 L 1380 580 L 1370 608 L 1350 608 Z" />
    </g>

    <!-- 7 Burning Candle Flames -->
    <g filter="url(#divineGlow)">
      <!-- Flame 1 -->
      <circle cx="640" cy="550" r="30" fill="url(#flameGlow)" />
      <path d="M 640 516 C 620 544, 620 568, 640 580 C 660 568, 660 544, 640 516 Z" fill="#ffffff" />

      <!-- Flame 2 -->
      <circle cx="756" cy="550" r="30" fill="url(#flameGlow)" />
      <path d="M 756 516 C 736 544, 736 568, 756 580 C 776 568, 776 544, 756 516 Z" fill="#ffffff" />

      <!-- Flame 3 -->
      <circle cx="872" cy="550" r="30" fill="url(#flameGlow)" />
      <path d="M 872 516 C 852 544, 852 568, 872 580 C 892 568, 892 544, 872 516 Z" fill="#ffffff" />

      <!-- Flame 4 (Center Taller Flame) -->
      <circle cx="1000" cy="524" r="36" fill="url(#flameGlow)" />
      <path d="M 1000 480 C 976 516, 976 544, 1000 556 C 1024 544, 1024 516, 1000 480 Z" fill="#ffffff" />

      <!-- Flame 5 -->
      <circle cx="1128" cy="550" r="30" fill="url(#flameGlow)" />
      <path d="M 1128 516 C 1108 544, 1108 568, 1128 580 C 1148 568, 1148 544, 1128 516 Z" fill="#ffffff" />

      <!-- Flame 6 -->
      <circle cx="1244" cy="550" r="30" fill="url(#flameGlow)" />
      <path d="M 1244 516 C 1224 544, 1224 568, 1244 580 C 1264 568, 1264 544, 1244 516 Z" fill="#ffffff" />

      <!-- Flame 7 -->
      <circle cx="1360" cy="550" r="30" fill="url(#flameGlow)" />
      <path d="M 1360 516 C 1340 544, 1340 568, 1360 580 C 1380 568, 1380 544, 1360 516 Z" fill="#ffffff" />
    </g>
  </g>

  <!-- 7. LOWER SYMBOL: Open Holy Bible -->
  <g filter="url(#divineGlow)" transform="translate(0, 30)">
    <!-- Leather Base Spine -->
    <path d="M 680 1080 C 840 1116, 960 1130, 1000 1170 C 1040 1130, 1160 1116, 1320 1080 L 1350 1220 C 1170 1256, 1040 1270, 1000 1304 C 960 1270, 830 1256, 650 1220 Z" fill="#78350f" stroke="url(#gold3D)" stroke-width="8" />

    <!-- Open Pages -->
    <path d="M 670 1070 C 830 1104, 950 1116, 996 1160 L 996 1264 C 950 1232, 830 1220, 660 1190 Z" fill="url(#goldHighlight)" stroke="#ffffff" stroke-width="3" />
    <path d="M 690 1090 C 836 1120, 940 1130, 990 1166 L 990 1252 C 940 1224, 836 1214, 680 1190 Z" fill="#fffbeb" opacity="0.95" />

    <path d="M 1330 1070 C 1170 1104, 1050 1116, 1004 1160 L 1004 1264 C 1050 1232, 1170 1220, 1340 1190 Z" fill="url(#goldHighlight)" stroke="#ffffff" stroke-width="3" />
    <path d="M 1310 1090 C 1164 1120, 1060 1130, 1010 1166 L 1010 1252 C 1060 1224, 1164 1214, 1320 1190 Z" fill="#fffbeb" opacity="0.95" />

    <!-- Book Spine Crease -->
    <line x1="1000" y1="1160" x2="1000" y2="1280" stroke="#b45309" stroke-width="6" />

    <!-- Embossed Cross on Left Page -->
    <g transform="translate(810, 1124)">
      <rect x="0" y="0" width="16" height="64" rx="4" fill="url(#gold3D)" stroke="#ffffff" stroke-width="1.6" />
      <rect x="-16" y="16" width="48" height="16" rx="4" fill="url(#gold3D)" stroke="#ffffff" stroke-width="1.6" />
    </g>

    <!-- Scripture Lines on Right Page -->
    <g stroke="#d97706" stroke-width="4" opacity="0.65" stroke-linecap="round">
      <line x1="1050" y1="1136" x2="1260" y2="1112" />
      <line x1="1050" y1="1156" x2="1250" y2="1132" />
      <line x1="1050" y1="1176" x2="1240" y2="1152" />
      <line x1="1050" y1="1196" x2="1230" y2="1172" />
    </g>
  </g>

  <!-- 8. TELUGU ARC TEXT: "తేజోమహిమ ప్రత్యక్షత" -->
  <g filter="url(#divineGlow)">
    <text font-family="Noto Sans Telugu" font-weight="bold" font-size="96" fill="url(#gold3D)">
      <textPath href="#teluguArc" startOffset="50%" text-anchor="middle">
        తేజోమహిమ ప్రత్యక్షత
      </textPath>
    </text>
  </g>

  <!-- 9. ENGLISH ARC TEXT: "TEJOMAHIMA PRATHYAKSHATHA" -->
  <g filter="url(#divineGlow)">
    <text font-family="Plus Jakarta Sans" font-weight="800" font-size="78" fill="url(#goldHighlight)" letter-spacing="8">
      <textPath href="#englishArc" startOffset="50%" text-anchor="middle">
        TEJOMAHIMA PRATHYAKSHATHA
      </textPath>
    </text>
  </g>

  <!-- Side Star Embellishments -->
  <g fill="url(#gold3D)" filter="url(#divineGlow)">
    <polygon points="280,1400 292,1370 316,1400 292,1430" />
    <polygon points="1720,1400 1732,1370 1756,1400 1732,1430" />
  </g>
</svg>`;

async function build() {
  console.log('Rendering 4K Church Logo SVG to PNG assets...');

  // Save SVG
  fs.writeFileSync('public/church_logo.svg', svgContent);

  // Render SVG using Resvg with fontBuffers loaded
  const resvg = new Resvg(svgContent, {
    font: {
      fontBuffers: [teluguFont, englishFont],
      defaultFontFamily: 'Plus Jakarta Sans',
    },
    fitTo: {
      mode: 'width',
      value: 2048,
    },
  });

  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();

  // Write files
  const targets = [
    'public/church_logo.png',
    'public/church_logo.jpg',
    'public/logo.png',
    'public/logo.jpg',
    'public/icon-512.png',
    'public/icon-192.png',
    'public/pwa-512x512.png',
    'public/pwa-192x192.png',
    'public/maskable-icon-512x512.png',
    'public/maskable-icon-192x192.png',
    'public/apple-touch-icon.png',
    'public/favicon.png',
    'src/assets/images/church_logo_1785789715613.jpg',
  ];

  for (const target of targets) {
    const dir = path.dirname(target);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(target, pngBuffer);
    console.log(`Saved ${target} (${pngBuffer.length} bytes)`);
  }

  console.log('4K Church Logo generated successfully with perfect Telugu and English typography!');
}

build().catch(console.error);
