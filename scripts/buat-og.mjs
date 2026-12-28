/** Skrip sekali jalan: buat public/og.png (1200x630) untuk card share WhatsApp.
 *  Latar + teks dari SVG, logo dari PNG di-composite (composite PNG lebih andal).
 */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const W = 1200;
const H = 630;

const svgBg = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="20%" cy="15%" r="90%">
      <stop offset="0%" stop-color="#2a1210"/>
      <stop offset="100%" stop-color="#0b0b0e"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <circle cx="1050" cy="120" r="320" fill="#ED5D4A" opacity="0.07"/>
  <circle cx="120" cy="540" r="260" fill="#ED5D4A" opacity="0.05"/>
</svg>`;

const svgTeks = `
<svg width="${W}" height="200" xmlns="http://www.w3.org/2000/svg">
  <text x="${W / 2}" y="60" text-anchor="middle" font-family="Inter, Arial, sans-serif"
        font-size="54" font-weight="700" fill="#F5F5F5">Database Fosil</text>
  <text x="${W / 2}" y="125" text-anchor="middle" font-family="Inter, Arial, sans-serif"
        font-size="54" font-weight="700" fill="#ED5D4A">TBM ALERT</text>
</svg>`;

// Sup lingkaran dari logo TBM.
const logo = await sharp(readFileSync("public/tbm.png"))
  .resize(300, 300, { fit: "cover" })
  .composite([
    {
      input: Buffer.from(
        `<svg width="300" height="300"><circle cx="150" cy="150" r="150" fill="white"/></svg>`
      ),
      blend: "dest-in",
    },
  ])
  .png()
  .toBuffer();

const teks = await sharp(Buffer.from(svgTeks)).png().toBuffer();

const bg = await sharp(Buffer.from(svgBg)).png().toBuffer();

const final = await sharp(bg)
  .composite([
    { input: logo, left: (W - 300) / 2, top: 80 },
    { input: teks, left: 0, top: 430 },
  ])
  .png()
  .toBuffer();

writeFileSync("public/og.png", final);
console.log("public/og.png dibuat", final.length, "bytes");
