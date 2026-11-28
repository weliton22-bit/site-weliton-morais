// Gera as versoes otimizadas da foto (AVIF, WebP e JPG) em public/img.
// Uso: npm run images
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'assets-src/foto-weliton-original.jpeg';
const OUT = 'public/img';
fs.mkdirSync(OUT, {recursive: true});

const meta = await sharp(SRC).metadata();
console.log('original', meta.width, 'x', meta.height);

// Ajuste leve: nitidez suave e um toque de brilho. Nada de IA generativa.
const base = () => sharp(SRC).rotate().modulate({brightness: 1.03, saturation: 1.03}).sharpen({sigma: 0.7});

// Recortes em proporcao da imagem original (1135 x 1386)
const W = meta.width, H = meta.height;
const crops = {
  // Retrato 4:5, da cabeca a cintura
  retrato: {left: Math.round(W * 0.12), top: Math.round(H * 0.11), width: Math.round(W * 0.74), height: Math.round(W * 0.74 * 1.25)},
  // Avatar quadrado centrado no rosto
  avatar: {left: Math.round(W * 0.30), top: Math.round(H * 0.125), width: Math.round(W * 0.40), height: Math.round(W * 0.40)},
};

async function emit(name, crop, widths, {jpg} = {}) {
  for (const w of widths) {
    const img = () => base().extract(crop).resize({width: w});
    await img().avif({quality: 52, effort: 6}).toFile(path.join(OUT, `${name}-${w}.avif`));
    await img().webp({quality: 74, effort: 6}).toFile(path.join(OUT, `${name}-${w}.webp`));
    if (jpg === w) await img().jpeg({quality: 76, mozjpeg: true, progressive: true}).toFile(path.join(OUT, `${name}-${w}.jpg`));
  }
}

await emit('weliton-retrato', crops.retrato, [320, 480, 640, 800], {jpg: 640});
await emit('weliton-avatar', crops.avatar, [112, 224], {jpg: 224});

// Imagem de compartilhamento (WhatsApp/Facebook) 1200x630
await base()
  .resize({width: 1200, height: 630, fit: 'cover', position: 'attention'})
  .jpeg({quality: 78, mozjpeg: true})
  .toFile(path.join(OUT, 'og-weliton.jpg'));

for (const f of fs.readdirSync(OUT)) console.log(f.padEnd(28), (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(1), 'KB');
