import fs from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';

const mark = `<rect x="0.5" y="0.5" width="31" height="31" rx="8" fill="#f5b301"/>
  <g fill="#1c1917" transform="translate(16 16) rotate(35) scale(.74) translate(-16 -15.3)">
    <rect x="13.5" y="1" width="5" height="3.6" rx="1"/>
    <path d="M12.4 5.6h7.2l-1 7h-5.2Z"/>
    <rect x="8.5" y="13.6" width="15" height="5.6" rx="1.2"/>
    <rect x="11" y="20.2" width="10" height="5" rx="0.8"/>
    <path d="M16 25.2v2.4M12.6 25.2v4.4h5.4" fill="none" stroke="#1c1917" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#fbf7ef"/>
  <g transform="translate(120 175) scale(5)">${mark}</g>
  <text x="330" y="270" font-family="Arial, Helvetica, sans-serif" font-size="84" font-weight="bold" fill="#1c1917">exartima<tspan fill="#7a3e00" font-weight="normal">.app</tspan></text>
  <text x="330" y="345" font-family="Arial, Helvetica, sans-serif" font-size="40" fill="#57534e">Τι σου είπε ο μάστορας; Σου εξηγούμε απλά.</text>
  <rect y="598" width="1200" height="32" fill="#f5b301"/>
</svg>`;

async function main() {
  const outPath = path.resolve(process.cwd(), 'public', 'og-default.png');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await sharp(Buffer.from(svg)).png().toFile(outPath);
  console.log(`Generated ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
