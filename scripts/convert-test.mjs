import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs';

const input = 'C:\\Users\\Hassan\\.gemini\\antigravity\\brain\\84952c62-c439-44c8-b2ca-da105b3c7a62\\apples_1795123026395.jpg';
const destDir = 'public/images/lessons/a1/a1-05';

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

const dest = path.join(destDir, 'apples.webp');

sharp(input)
  .resize({ width: 800 })
  .webp({ quality: 85 })
  .toFile(dest)
  .then((info) => {
    console.log('Successfully saved apples.webp:', info);
  })
  .catch((err) => {
    console.error('Error converting image:', err);
    process.exit(1);
  });
