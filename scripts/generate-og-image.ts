import fs from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0b1220"/>
  <text x="600" y="260" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="96" font-weight="bold" fill="#ffffff">Exartima</text>
  <text x="600" y="350" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="38" fill="#c9d2e0">Μάθε τα ανταλλακτικά του αυτοκινήτου σου</text>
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
