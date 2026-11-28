import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const assets = path.join(root, 'assets');
await mkdir(assets, { recursive: true });

const gradient = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3B82F6"/>
      <stop offset="0.55" stop-color="#2563EB"/>
      <stop offset="1" stop-color="#1D4ED8"/>
    </linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#F8FAFC"/>
    </linearGradient>
  </defs>
`;

function checklistCard({ x = 252, y = 202, width = 520, height = 620, scale = 1 } = {}) {
  const pad = 78 * scale;
  const rowGap = 104 * scale;
  const rowY = y + 152 * scale;
  const circle = 54 * scale;
  const lineH = 26 * scale;
  const lineW = 230 * scale;

  const rows = [0, 1, 2]
    .map((index) => {
      const cy = rowY + index * rowGap;
      const done = index === 0;
      return `
        <circle cx="${x + pad + circle / 2}" cy="${cy}" r="${circle / 2}" fill="${done ? '#2563EB' : '#E2E8F0'}"/>
        ${
          done
            ? `<path d="M${x + pad + 14 * scale} ${cy} l${10 * scale} ${10 * scale} l${19 * scale} -${22 * scale}" stroke="#FFFFFF" stroke-width="${7 * scale}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
            : ''
        }
        <rect x="${x + pad + circle + 28 * scale}" y="${cy - lineH / 2}" width="${index === 2 ? lineW * 0.72 : lineW}" height="${lineH}" rx="${lineH / 2}" fill="${index === 0 ? '#DBEAFE' : '#E2E8F0'}"/>
      `;
    })
    .join('');

  return `
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${84 * scale}" fill="url(#card)"/>
    <rect x="${x + width / 2 - 92 * scale}" y="${y - 28 * scale}" width="${184 * scale}" height="${56 * scale}" rx="${28 * scale}" fill="#2563EB"/>
    <circle cx="${x + width / 2}" cy="${y - 0 * scale}" r="${8 * scale}" fill="#FFFFFF" opacity="0.9"/>
    ${rows}
    <rect x="${x + pad}" y="${y + height - 92 * scale}" width="${width - pad * 2}" height="${16 * scale}" rx="${8 * scale}" fill="#F1F5F9"/>
  `;
}

const iconSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${gradient}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <circle cx="860" cy="150" r="250" fill="#FFFFFF" opacity="0.07"/>
  <circle cx="140" cy="900" r="300" fill="#FFFFFF" opacity="0.06"/>
  ${checklistCard()}
</svg>
`;

const foregroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${gradient}
  ${checklistCard({ x: 282, y: 232, width: 460, height: 548, scale: 0.885 })}
</svg>
`;

const backgroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${gradient}
  <rect width="1024" height="1024" fill="url(#bg)"/>
</svg>
`;

const monochromeSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <rect x="252" y="202" width="520" height="620" rx="84" fill="#FFFFFF"/>
  <rect x="420" y="174" width="184" height="56" rx="28" fill="#FFFFFF"/>
  <circle cx="370" cy="354" r="27" fill="#000000"/>
  <rect x="424" y="341" width="230" height="26" rx="13" fill="#000000"/>
  <circle cx="370" cy="458" r="27" fill="#000000"/>
  <rect x="424" y="445" width="230" height="26" rx="13" fill="#000000"/>
  <circle cx="370" cy="562" r="27" fill="#000000"/>
  <rect x="424" y="549" width="166" height="26" rx="13" fill="#000000"/>
</svg>
`;

const splashSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  ${gradient}
  ${checklistCard({ x: 126, y: 101, width: 260, height: 310, scale: 0.5 })}
</svg>
`;

async function render(svg, size, file, background) {
  let pipeline = sharp(Buffer.from(svg)).resize(size, size);
  if (background) {
    pipeline = pipeline.flatten({ background });
  }
  await pipeline.png().toFile(path.join(assets, file));
  console.log(`✓ ${file} (${size}x${size})`);
}

await render(iconSvg, 1024, 'icon.png');
await render(foregroundSvg, 1024, 'android-icon-foreground.png');
await render(backgroundSvg, 1024, 'android-icon-background.png');
await render(monochromeSvg, 1024, 'android-icon-monochrome.png');
await render(splashSvg, 512, 'splash-icon.png');
await render(iconSvg, 96, 'favicon.png');
