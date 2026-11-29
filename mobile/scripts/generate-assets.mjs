import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const assets = path.join(root, 'assets');
await mkdir(assets, { recursive: true });

const INK = '#0B0D12';
const WHITE = '#FFFFFF';

function brandMark({ scale = 1, opacity = 1 } = {}) {
  return `
    <g transform="translate(${(1024 - 1024 * scale) / 2} ${(1024 - 1024 * scale) / 2}) scale(${scale})" opacity="${opacity}">
      <rect x="320" y="256" width="76.8" height="512" rx="38.4" fill="${WHITE}"/>
      <rect x="307.2" y="348.16" width="435.2" height="76.8" rx="38.4" fill="${WHITE}" transform="rotate(-36.5 524.8 386.56)"/>
      <rect x="307.2" y="604.16" width="435.2" height="76.8" rx="38.4" fill="${WHITE}" transform="rotate(36.5 524.8 642.56)"/>
      <circle cx="780.8" cy="281.6" r="35.84" fill="${WHITE}" opacity="0.55"/>
    </g>
  `;
}

const iconSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="${INK}"/>
  ${brandMark()}
</svg>
`;

const foregroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${brandMark({ scale: 0.72 })}
</svg>
`;

const backgroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="${INK}"/>
</svg>
`;

const monochromeSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${brandMark({ scale: 0.72 })}
</svg>
`;

const splashSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${brandMark({ scale: 0.58 })}
</svg>
`;

async function render(svg, size, file, background) {
  let pipeline = sharp(Buffer.from(svg)).resize(size, size);
  if (background) pipeline = pipeline.flatten({ background });
  await pipeline.png().toFile(path.join(assets, file));
  console.log(`Rendered ${file} (${size}x${size})`);
}

await render(iconSvg, 1024, 'icon.png');
await render(foregroundSvg, 1024, 'android-icon-foreground.png');
await render(backgroundSvg, 1024, 'android-icon-background.png');
await render(monochromeSvg, 1024, 'android-icon-monochrome.png');
await render(splashSvg, 512, 'splash-icon.png');
await render(iconSvg, 96, 'favicon.png');