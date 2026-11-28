import { readFile, writeFile } from 'node:fs/promises';
import { deflate } from 'node:zlib';
import { promisify } from 'node:util';

const deflateAsync = promisify(deflate);
const dir = 'C:/Users/Remansson/Desktop/mykuliah/report/assets';
const code = await readFile(`${dir}/flowchart.mmd`, 'utf8');

const toBase64Url = (buf) =>
  buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// 1. mermaid.ink rendered PNG
const encoded = toBase64Url(Buffer.from(code, 'utf8'));
const inkUrl = `https://mermaid.ink/img/${encoded}?type=png&bgColor=FFFFFF&width=1600`;
console.log('INK', inkUrl.slice(0, 90) + '...');

const res = await fetch(inkUrl, { headers: { 'user-agent': 'Mozilla/5.0' } });
console.log('ink status', res.status, res.headers.get('content-type'));
if (res.ok) {
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(`${dir}/flowchart.png`, buf);
  console.log('saved flowchart.png', buf.length);
}

// 2. mermaid.live share link (pako deflate + base64url)
const state = {
  code,
  mermaid: { theme: 'default' },
  autoSync: true,
  updateDiagram: true,
};
const packed = toBase64Url(await deflateAsync(Buffer.from(JSON.stringify(state), 'utf8')));
const liveUrl = `https://mermaid.live/edit#pako:${packed}`;
await writeFile(`${dir}/flowchart-link.txt`, liveUrl + '\n', 'utf8');
console.log('LIVE', liveUrl.slice(0, 90) + '...');
console.log('LIVE_LEN', liveUrl.length);
