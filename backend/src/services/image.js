'use strict';

const sharp = require('sharp');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const num = (v, d) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };

// Canonical output extension for every supported user-facing image format.
// HEIC/HEIF input is decoded natively; HEIC output is served as AVIF because
// this libvips/libheif build has no HEVC encoder.
const FORMAT_MAP = {
  jpg: 'jpg', jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
  avif: 'avif', heif: 'avif', heic: 'avif',
  tif: 'tiff', tiff: 'tiff',
  bmp: 'bmp',
  ico: 'ico',
};
const SUPPORTED_FORMATS = ['JPG', 'PNG', 'WEBP', 'GIF', 'AVIF', 'TIFF', 'BMP', 'ICO', 'HEIC'];

function canonicalExt(format = 'png') {
  const key = String(format || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ext = FORMAT_MAP[key];
  if (!ext) {
    const err = new Error(`Unsupported image format: ${format}. Supported: ${SUPPORTED_FORMATS.join(', ')}`);
    err.status = 400;
    throw err;
  }
  return ext;
}

// ---- Pure-JS BMP decoder (24/32-bit BI_RGB and 8-bit paletted) ----
function decodeBmp(buffer) {
  if (buffer.length < 54 || buffer.readUInt16LE(0) !== 0x4D42) return null;
  const pixelOffset = buffer.readUInt32LE(10);
  const dibSize = buffer.readUInt32LE(14);
  if (dibSize < 40) return null;
  const width = buffer.readInt32LE(18);
  const rawHeight = buffer.readInt32LE(22);
  const bpp = buffer.readUInt16LE(28);
  const compression = buffer.readUInt32LE(30);
  if (compression !== 0 || width <= 0 || rawHeight === 0 || ![8, 24, 32].includes(bpp)) return null;
  const topDown = rawHeight < 0;
  const height = Math.abs(rawHeight);
  if (width > 12000 || height > 12000) return null;

  const paletteCount = bpp <= 8 ? (buffer.readUInt32LE(46) || (1 << bpp)) : 0;
  const paletteStart = 14 + dibSize;
  const rowSize = Math.ceil((width * bpp) / 32) * 4;
  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    const srcRow = pixelOffset + (topDown ? y : height - 1 - y) * rowSize;
    if (srcRow + rowSize > buffer.length) return null;
    for (let x = 0; x < width; x++) {
      const dst = (y * width + x) * 4;
      if (bpp === 24 || bpp === 32) {
        const src = srcRow + x * (bpp / 8);
        rgba[dst] = buffer[src + 2];
        rgba[dst + 1] = buffer[src + 1];
        rgba[dst + 2] = buffer[src];
        rgba[dst + 3] = 255;
      } else {
        const idx = buffer[srcRow + x];
        const p = paletteStart + idx * 4;
        if (p + 3 >= buffer.length) return null;
        rgba[dst] = buffer[p + 2];
        rgba[dst + 1] = buffer[p + 1];
        rgba[dst + 2] = buffer[p];
        rgba[dst + 3] = 255;
      }
    }
  }
  return sharp(rgba, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

// ---- Pure-JS ICO decoder (PNG- or BMP-embedded entries) ----
function decodeIco(buffer) {
  if (buffer.length < 22 || buffer.readUInt16LE(0) !== 0 || buffer.readUInt16LE(2) !== 1) return null;
  const count = buffer.readUInt16LE(4);
  let best = null;
  for (let i = 0; i < Math.min(count, 64); i++) {
    const entry = 6 + i * 16;
    if (entry + 16 > buffer.length) break;
    const size = buffer.readUInt32LE(entry + 8);
    const offset = buffer.readUInt32LE(entry + 12);
    if (size > 0 && offset + size <= buffer.length && (!best || size > best.size)) best = { size, offset };
  }
  if (!best) return null;
  const img = buffer.subarray(best.offset, best.offset + best.size);
  if (img.length >= 8 && img.readUInt32BE(0) === 0x89504E47) return img; // embedded PNG
  if (img.length >= 40) {
    const h = Math.abs(img.readInt32LE(8)) || 0;
    // ICO BMP entries store XOR + AND masks, so DIB height is 2x actual.
    const dib = Buffer.concat([Buffer.alloc(14), img.subarray(0, Math.min(img.length, 14 + Math.ceil(img.readInt32LE(4) * (img.readUInt16LE(12) / 8) / 4) * 4 + (h / 2) * Math.ceil(img.readInt32LE(4) * (img.readUInt16LE(12) / 8) / 4)))]);
    dib.writeUInt16LE(0x4D42, 0);
    dib.writeUInt32LE(dib.length + img.length, 2);
    dib.writeUInt32LE(14, 10);
    dib.writeInt32LE(h / 2, 22);
    return decodeBmp(dib);
  }
  return null;
}

async function decodeAny(buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  if (buf.length >= 2 && buf[0] === 0x42 && buf[1] === 0x4D) {
    const png = decodeBmp(buf);
    if (png) return png;
  }
  if (buf.length >= 6 && buf[0] === 0 && buf[1] === 0 && buf[2] === 1 && buf[3] === 0) {
    const png = decodeIco(buf);
    if (png) return png;
  }
  return buf;
}

function toSharp(buffer) {
  // failOn: 'none' allows decoding slightly malformed real-world files;
  // limitInputPixels guards against decompression bombs.
  return sharp(buffer, { failOn: 'none', limitInputPixels: 80_000_000, animated: false }).rotate();
}

function asSharp(input) {
  return input && typeof input.toBuffer === 'function' ? input : toSharp(input);
}

async function inputSharp(buffer) {
  return toSharp(await decodeAny(buffer));
}

async function encodeBmp(buffer) {
  const { data, info } = await asSharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const pixels = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    const srcRow = (height - 1 - y) * width * channels;
    const dstRow = y * rowSize;
    for (let x = 0; x < width; x++) {
      const s = srcRow + x * channels;
      const d = dstRow + x * 3;
      pixels[d] = data[s + 2];
      pixels[d + 1] = data[s + 1];
      pixels[d + 2] = data[s];
    }
  }
  const file = Buffer.alloc(54);
  file.writeUInt16LE(0x4D42, 0);
  file.writeUInt32LE(54 + pixels.length, 2);
  file.writeUInt32LE(54, 10);
  file.writeUInt32LE(40, 14);
  file.writeInt32LE(width, 18);
  file.writeInt32LE(height, 22);
  file.writeUInt16LE(1, 26);
  file.writeUInt16LE(24, 28);
  file.writeUInt32LE(pixels.length, 34);
  return Buffer.concat([file, pixels]);
}

async function encodeIco(buffer) {
  const png = await asSharp(buffer)
    .resize(256, 256, { fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toBuffer();
  const { width, height } = await sharp(png).metadata();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header[6] = width >= 256 ? 0 : width;
  header[7] = height >= 256 ? 0 : height;
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  return Buffer.concat([header, png]);
}

async function encodeFormat(buffer, format, quality = 92) {
  const ext = canonicalExt(format);
  if (ext === 'bmp') return encodeBmp(buffer);
  if (ext === 'ico') return encodeIco(buffer);
  const img = asSharp(buffer);
  switch (ext) {
    case 'jpg': return img.flatten({ background: '#ffffff' }).jpeg({ quality, mozjpeg: true }).toBuffer();
    case 'png': return img.png({ compressionLevel: 9, palette: quality < 90 }).toBuffer();
    case 'webp': return img.webp({ quality }).toBuffer();
    case 'gif': return img.gif().toBuffer();
    case 'avif': return img.avif({ quality }).toBuffer();
    case 'tiff': return img.tiff({ compression: 'lzw' }).toBuffer();
    default: return img.png().toBuffer();
  }
}

async function convert(buffer, format = 'PNG', opts = {}) {
  return encodeFormat(await decodeAny(buffer), format, num(opts.quality, 92));
}

async function normalize(buffer, format = 'jpg') {
  return convert(buffer, format);
}

async function overlayNameDate(buffer, { name = '', date = '' }) {
  const img = await inputSharp(buffer);
  const meta = await img.metadata();
  const w = meta.width || 600;
  const h = meta.height || 800;
  const bandH = Math.max(70, Math.round(h * 0.12));
  const nameSize = Math.max(14, Math.round(w * 0.042));
  const dateSize = Math.max(11, Math.round(w * 0.028));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect x="0" y="${h - bandH}" width="${w}" height="${bandH}" fill="#ffffff"/>
    <text x="${w / 2}" y="${h - bandH + nameSize + 6}" font-family="Arial, Helvetica, sans-serif" font-size="${nameSize}" font-weight="bold" text-anchor="middle" fill="#111827">${esc(String(name).toUpperCase())}</text>
    <text x="${w / 2}" y="${h - 12}" font-family="Arial, Helvetica, sans-serif" font-size="${dateSize}" text-anchor="middle" fill="#374151">DATE: ${esc(date)}</text>
  </svg>`;
  return toSharp(await decodeAny(buffer))
    .resize(w, h, { fit: 'cover', position: 'attention' })
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}

async function joinPhotoSignature(photo, signature) {
  const photoSharp = await inputSharp(photo);
  const sigSharp = await inputSharp(signature);
  const pm = await photoSharp.metadata();
  const sm = await sigSharp.metadata();
  const width = Math.max(pm.width || 300, sm.width || 300, 400);
  const photoH = Math.round(((pm.height || 400) / (pm.width || 300)) * width);
  const sigH = Math.round(((sm.height || 100) / (sm.width || 300)) * width) || Math.round(width * 0.25);
  const gap = Math.round(width * 0.04);
  const height = photoH + gap + sigH;
  return sharp({ create: { width, height, channels: 3, background: '#ffffff' } })
    .composite([
      { input: await photoSharp.clone().resize(width, photoH, { fit: 'contain', background: '#ffffff' }).jpeg().toBuffer(), top: 0, left: 0 },
      { input: await sigSharp.clone().resize(width, sigH, { fit: 'contain', background: '#ffffff' }).jpeg().toBuffer(), top: photoH + gap, left: 0 },
    ])
    .jpeg({ quality: 92 })
    .toBuffer();
}

async function compressToKb(buffer, targetKb, format = 'jpg') {
  const target = num(targetKb, 20) * 1024;
  const src = await decodeAny(buffer);
  const meta = await toSharp(src).metadata();
  let best = null;
  const encode = async (quality, scale = 1) => {
    let img = toSharp(src);
    if (scale < 1) img = img.resize(Math.max(1, Math.round((meta.width || 300) * scale)));
    return encodeFormat(img, format, quality);
  };
  for (const q of [92, 85, 75, 65, 55, 45, 35, 25, 18, 12, 8]) {
    let out = await encode(q);
    if (out.length <= target) return out;
    if (!best || out.length < best.length) best = out;
    for (const scale of [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3]) {
      out = await encode(q, scale);
      if (out.length <= target) return out;
      if (out.length < best.length) best = out;
    }
  }
  return best;
}

const UNIT_FACTORS = {
  Pixels: 1, Inches: 1, Centimeters: 1, Millimeters: 1,
};

function pixelsFor(value, unit, dpi) {
  const v = num(value, 0);
  if (!v) return 0;
  const d = num(dpi, 200);
  switch (String(unit)) {
    case 'Inches': return Math.round(v * d);
    case 'Incheses': return Math.round(v * d);
    case 'Cm':
    case 'Centimeters': return Math.round((v / 2.54) * d);
    case 'Mm':
    case 'Millimeters': return Math.round((v / 25.4) * d);
    default: return Math.round(v);
  }
}

async function resizeExact(buffer, opts = {}) {
  const src = await decodeAny(buffer);
  const meta = await toSharp(src).metadata();
  let w = pixelsFor(opts.width, opts.unit, opts.dpi);
  let h = pixelsFor(opts.height, opts.unit, opts.dpi);
  if (!w && !h) {
    const scale = num(opts.scale, 1);
    w = Math.round((meta.width || 300) * scale);
    h = Math.round((meta.height || 300) * scale);
  }
  w = w || Math.round(((meta.height || 300) / (meta.width || 300)) * h);
  h = h || Math.round(((meta.width || 300) / (meta.height || 300)) * w);
  const resized = await toSharp(src)
    .resize(w, h, { fit: 'cover', position: 'attention', background: '#ffffff' })
    .withMetadata({ density: num(opts.dpi, 200) })
    .png()
    .toBuffer();
  const format = canonicalExt(opts.format || 'jpg');
  let out = opts.targetKb ? await compressToKb(resized, opts.targetKb, format) : await encodeFormat(resized, format);
  return out;
}

async function removeBackground(buffer) {
  const src = await inputSharp(buffer);
  const { data, info } = await src
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = Buffer.from(data);
  for (let i = 0; i < data.length; i += info.channels) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const brightness = (r + g + b) / 3;
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    if (brightness > 232 && spread < 28) out[i + 3] = 0;
    else if (brightness > 210 && spread < 20) out[i + 3] = Math.round(((255 - brightness) / 45) * 255);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .png()
    .toBuffer();
}

async function passportSheet(buffer) {
  const cut = await (await inputSharp(buffer)).resize(413, 531, { fit: 'cover', position: 'attention' }).jpeg({ quality: 92 }).toBuffer();
  const cellW = 440, cellH = 560, cols = 2, rows = 4, pad = 18;
  const width = cols * cellW + pad, height = rows * cellH + pad;
  const parts = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    parts.push({ input: cut, left: pad + c * cellW + 13, top: pad + r * cellH + 14 });
  }
  return sharp({ create: { width, height, channels: 3, background: '#ffffff' } })
    .composite(parts).png().toBuffer();
}

async function poster(layers = [], background = '#111827', width = 800, height = 1200) {
  const parts = [];
  for (const layer of layers) {
    const x = num(layer.x, 40), y = num(layer.y, 40);
    const w = num(layer.w, width - 80), h = num(layer.h, 120);
    if (layer.type === 'text') {
      parts.push(`<text x="${x}" y="${y + 40}" font-family="Arial, Helvetica, sans-serif" font-size="${num(layer.fontSize, 42)}" font-weight="${layer.bold ? 'bold' : 'normal'}" fill="${esc(layer.color || '#ffffff')}">${esc(layer.text)}</text>`);
    } else if (layer.type === 'image' && layer.data) {
      const png = await convert(layer.data, 'png');
      parts.push(`<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${png.toString('base64')}"/>`);
    } else if (layer.type === 'circle') {
      parts.push(`<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(w, h) / 2}" fill="${esc(layer.color || '#ffffff')}"/>`);
    } else if (layer.type === 'rounded') {
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${num(layer.radius, 24)}" fill="${esc(layer.color || '#ffffff')}"/>`);
    } else {
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${esc(layer.color || '#ffffff')}"/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${esc(background)}"/>${parts.join('')}</svg>`;
  return sharp(Buffer.from(svg), { density: 150 }).png().toBuffer();
}

const ID_THEMES = {
  'College': { bg: '#ffffff', header: '#B91C1C', accent: '#FACC15', text: '#B91C1C' },
  'Sch Blue': { bg: '#ffffff', header: '#1D4ED8', accent: '#BFDBFE', text: '#1D4ED8' },
  'Sch Green': { bg: '#F7FEE7', header: '#14532D', accent: '#FACC15', text: '#B91C1C' },
  'Inter Blue': { bg: '#0F172A', header: '#1E3A8A', accent: '#FACC15', text: '#DC2626' },
  'Press ID': { bg: '#B91C1C', header: '#991B1B', accent: '#FACC15', text: '#ffffff' },
};

async function idCardPng(data = {}, template = 'College', photoBuffer = null) {
  const t = ID_THEMES[template] || ID_THEMES.College;
  const w = 760, h = 1180;
  const photo = photoBuffer
    ? `<image x="250" y="180" width="260" height="300" preserveAspectRatio="xMidYMid slice" href="data:image/png;base64,${(await convert(photoBuffer, 'png')).toString('base64')}"/>`
    : `<circle cx="380" cy="330" r="130" fill="${t.accent}"/><text x="380" y="345" font-family="Arial" font-size="92" text-anchor="middle" fill="${t.text}">${esc((data.name || 'N')[0])}</text>`;
  const rows = [
    ['Father Name', data.fatherName], ['Class / Course', data.className || data.course],
    ['DOB', data.dob], ['Phone', data.phone], ['Address', data.address],
  ].filter(([, v]) => v);
  const rowSvg = rows.map(([k, v], i) => `<text x="62" y="${570 + i * 52}" font-family="Arial" font-size="25" fill="${t.text}">${esc(k)} : ${esc(v)}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="${t.bg}"/>
    <rect width="100%" height="150" fill="${t.header}"/>
    <text x="380" y="66" font-family="Arial" font-size="34" font-weight="bold" text-anchor="middle" fill="#ffffff">${esc(data.institute || data.schoolName || 'INSTITUTE')}</text>
    <text x="380" y="112" font-family="Arial" font-size="22" text-anchor="middle" fill="${t.accent}">${esc(data.place || data.address || '')}</text>
    ${photo}
    <text x="380" y="530" font-family="Arial" font-size="38" font-weight="bold" text-anchor="middle" fill="${t.text}">${esc(data.name || 'STUDENT NAME')}</text>
    ${rowSvg}
    <rect x="62" y="900" width="636" height="110" fill="${t.accent}" opacity="0.35"/>
    <text x="380" y="944" font-family="Arial" font-size="26" text-anchor="middle" fill="${t.text}">ID NO.: ${esc(data.idNumber || '')}</text>
    <text x="380" y="982" font-family="Arial" font-size="24" text-anchor="middle" fill="${t.text}">SESSION ${esc(data.session || '')}</text>
    <text x="380" y="1100" font-family="Arial" font-size="30" font-weight="bold" text-anchor="middle" fill="${t.header}">ID CARD</text>
    <text x="380" y="1140" font-family="Arial" font-size="20" text-anchor="middle" fill="${t.text}">${esc(data.validUntil ? `VALID: ${data.validUntil}` : 'NITECORE STUDIO')}</text>
  </svg>`;
  return sharp(Buffer.from(svg), { density: 150 }).png().toBuffer();
}

module.exports = {
  normalize, overlayNameDate, joinPhotoSignature, compressToKb, resizeExact, convert,
  removeBackground, passportSheet, poster, idCardPng, pixelsFor, toSharp, decodeAny,
  encodeFormat, canonicalExt, SUPPORTED_FORMATS,
};
