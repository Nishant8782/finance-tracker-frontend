/**
 * Generates minimal valid PNG assets for Expo app
 * Run: node generate_assets.js
 * No external dependencies required
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createPng(width, height, r, g, b) {
  // PNG signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;  // bit depth
  ihdrData[9] = 2;  // color type: RGB
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdr = makeChunk('IHDR', ihdrData);

  // Raw pixel data: for each row: filter byte (0) + RGB * width
  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(height * rowSize);
  for (let y = 0; y < height; y++) {
    raw[y * rowSize] = 0; // filter type: None
    for (let x = 0; x < width; x++) {
      raw[y * rowSize + 1 + x * 3] = r;
      raw[y * rowSize + 1 + x * 3 + 1] = g;
      raw[y * rowSize + 1 + x * 3 + 2] = b;
    }
  }

  // Compress pixel data
  const compressed = zlib.deflateSync(raw);
  const idat = makeChunk('IDAT', compressed);

  // IEND chunk
  const iend = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdr, idat, iend]);
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBytes = Buffer.from(type, 'ascii');
  const crcData = Buffer.concat([typeBytes, data]);
  const crc = Buffer.alloc(4);
  crc.writeInt32BE(crc32(crcData), 0);
  return Buffer.concat([len, typeBytes, data, crc]);
}

// CRC-32 implementation
const crcTable = (() => {
  const t = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return crc ^ -1;
}

// Primary purple color: #6C63FF → 108,99,255
const R = 108, G = 99, B = 255;

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

const assets = [
  { file: 'icon.png',          w: 1024, h: 1024 },
  { file: 'adaptive-icon.png', w: 1024, h: 1024 },
  { file: 'splash.png',        w: 1284, h: 2778 },
  { file: 'favicon.png',       w: 32,   h: 32   },
];

for (const { file, w, h } of assets) {
  const out = path.join(assetsDir, file);
  // For large images use a downscaled generation to avoid OOM, Expo only checks existence
  const maxDim = 128;
  const sw = Math.min(w, maxDim);
  const sh = Math.min(h, maxDim);
  const png = createPng(sw, sh, R, G, B);
  fs.writeFileSync(out, png);
  console.log(`✅ Created ${file} (${sw}x${sh} purple placeholder)`);
}

console.log('\nAll assets created! Run `npx expo start` now.');
