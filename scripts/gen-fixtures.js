'use strict';

/**
 * Generates the upload fixtures used by the avatar tests:
 *
 *   postman/fixtures/avatar.jpg  valid 16x16 grayscale JPEG      -> 200
 *   postman/fixtures/doc.pdf     minimal PDF (wrong MIME type)   -> 400
 *   postman/fixtures/big.jpg     JPEG padded past 2 MB           -> 413
 *
 * Everything is built with Node's standard library only, so the fixtures are
 * reproducible on any machine (`npm run gen:fixtures`).
 */

const fs = require('fs');
const path = require('path');

const FIXTURE_DIR = path.join(__dirname, '..', 'postman', 'fixtures');
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const u16 = (value) => {
  const buffer = Buffer.alloc(2);
  buffer.writeUInt16BE(value, 0);
  return buffer;
};

const segment = (marker, payload) =>
  Buffer.concat([Buffer.from([0xff, marker]), u16(payload.length + 2), payload]);

/**
 * Minimal baseline grayscale JPEG: 8-bit precision, one component, a flat
 * quantisation table, one-bit Huffman tables (DC symbol 0 and EOB only) and a
 * uniform mid-grey image, so every block encodes as `DC diff 0` + `EOB`.
 */
const buildJpeg = (width = 16, height = 16) => {
  const app0 = segment(
    0xe0,
    Buffer.concat([
      Buffer.from('JFIF\0', 'binary'),
      Buffer.from([0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00]),
    ])
  );

  const dqt = segment(0xdb, Buffer.concat([Buffer.from([0x00]), Buffer.alloc(64, 0x01)]));

  const sof0 = segment(
    0xc0,
    Buffer.concat([
      Buffer.from([0x08]),
      u16(height),
      u16(width),
      Buffer.from([0x01, 0x01, 0x11, 0x00]),
    ])
  );

  const dht = (tableClass) =>
    segment(
      0xc4,
      Buffer.concat([
        Buffer.from([tableClass << 4]),
        Buffer.from([0x01, ...Array(15).fill(0x00)]),
        Buffer.from([0x00]),
      ])
    );

  const sos = segment(0xda, Buffer.from([0x01, 0x01, 0x00, 0x00, 0x3f, 0x00]));

  const blockCount = Math.ceil(width / 8) * Math.ceil(height / 8);
  const bits = blockCount * 2; // two 1-bit codes per block: DC diff 0, then EOB
  const entropy = Buffer.alloc(Math.ceil(bits / 8));
  if (bits % 8 !== 0) {
    // JPEG pads the final byte with 1-bits.
    entropy[entropy.length - 1] = 0xff >> (bits % 8);
  }

  return Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    app0,
    dqt,
    sof0,
    dht(0),
    dht(1),
    sos,
    entropy,
    Buffer.from([0xff, 0xd9]),
  ]);
};

const buildPdf = () => {
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  for (const object of objects) {
    offsets.push(pdf.length);
    pdf += object;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'binary');
};

const main = () => {
  fs.mkdirSync(FIXTURE_DIR, { recursive: true });

  const avatar = buildJpeg();
  fs.writeFileSync(path.join(FIXTURE_DIR, 'avatar.jpg'), avatar);

  const pdf = buildPdf();
  fs.writeFileSync(path.join(FIXTURE_DIR, 'doc.pdf'), pdf);

  // Oversized file: same JPEG bytes padded with a trailing comment, so it is
  // still recognisably an image but well over the 2 MB multer limit.
  const target = MAX_AVATAR_BYTES + 512 * 1024;
  const big = Buffer.concat([avatar, Buffer.alloc(target - avatar.length, 0x20)]);
  fs.writeFileSync(path.join(FIXTURE_DIR, 'big.jpg'), big);

  const kb = (buffer) => `${(buffer.length / 1024).toFixed(1)} kB`;
  console.log(`avatar.jpg  ${kb(avatar)} (${avatar.length} bytes)`);
  console.log(`doc.pdf     ${kb(pdf)} (${pdf.length} bytes)`);
  console.log(`big.jpg     ${kb(big)} (${big.length} bytes, over the 2 MB limit)`);
};

main();
