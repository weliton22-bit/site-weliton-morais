// Gera public/favicon.ico (16, 32 e 48 px, PNG dentro do ICO) a partir de public/favicon.svg.
// Uso: npm run favicon
import fs from 'node:fs';
import sharp from 'sharp';

const svg = fs.readFileSync('public/favicon.svg');
const tamanhos = [16, 32, 48];
const pngs = await Promise.all(tamanhos.map((s) => sharp(svg, {density: 384}).resize(s, s).png({compressionLevel: 9}).toBuffer()));

// Cabecalho ICO (6 bytes) + uma entrada de 16 bytes por imagem + os PNGs
const cab = Buffer.alloc(6);
cab.writeUInt16LE(0, 0);
cab.writeUInt16LE(1, 2);
cab.writeUInt16LE(pngs.length, 4);
let offset = 6 + 16 * pngs.length;
const entradas = pngs.map((png, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(tamanhos[i] % 256, 0);
  e.writeUInt8(tamanhos[i] % 256, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(png.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += png.length;
  return e;
});
fs.writeFileSync('public/favicon.ico', Buffer.concat([cab, ...entradas, ...pngs]));
console.log('favicon.ico', fs.statSync('public/favicon.ico').size, 'bytes');
