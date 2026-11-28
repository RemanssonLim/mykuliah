import { createRequire } from 'node:module';

const require = createRequire('C:/Users/Remansson/Desktop/mykuliah/mobile/package.json');
const sharp = require('sharp');

const src = 'C:/Users/Remansson/Desktop/mykuliah/report/assets/uib-lg.webp';
const meta = await sharp(src).metadata();
console.log('meta', meta.width, meta.height, meta.hasAlpha, meta.format);

await sharp(src).png().toFile('C:/Users/Remansson/Desktop/mykuliah/report/assets/uib-lg.png');
console.log('done');
