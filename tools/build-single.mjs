// Bundles the whole game into dist/santas-world-adventure.html (one file, easy to share).
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
// The satellite pictures travel inside the page, next to their positions.
const pictures = Object.fromEntries(readdirSync(new URL('img/satellite/', root)).map(f => [f.replace('.webp', ''), 'data:image/webp;base64,' + readFileSync(new URL('img/satellite/' + f, root)).toString('base64')]));
const html = read('index.html')
  .replace('<script src="js/data/satellite.js"></script>', s => `${s}\n<script>window.SATELLITE_FILES=${JSON.stringify(pictures)};</script>`)
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, p) => `<style>\n${read(p)}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, p) => `<script>\n${read(p).replace(/<\/script/gi, '<\\/script')}</script>`);
mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/santas-world-adventure.html', root), html);
console.log('dist/santas-world-adventure.html', Math.round(html.length / 1024), 'KB');
