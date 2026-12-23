'use strict';

const sharp = require('sharp');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const num = (v, d) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };

function toSharp(buffer) {
  return sharp(buffer, { failOn: 'none', limitInputPixels: 80_000_000 }).rotate();
}

async function normalize(buffer, format = 'jpg') {
  const img = toSharp(buffer);
  if (format === 'png') return img.png({ compressionLevel: 9 }).toBuffer();
  if (format === 'webp') return img.webp({ quality: 92 }).toBuffer();
  return img.jpeg({ quality: 92, mozjpeg: true }).toBuffer();
}

async function overlayNameDate(buffer, { name = '', date = '' }) {
  const meta = await toSharp(buffer).metadata();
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
  return toSharp(buffer)
    .resize(w, h, { fit: 'cover', position: 'attention' })
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}

async function joinPhotoSignature(photo, signature) {
  const pm = await toSharp(photo).metadata();
  const sm = await toSharp(signature).metadata();
  const width = Math.max(pm.width || 300, sm.width || 300, 400);
  const photoH = Math.round(((pm.height || 400) / (pm.width || 300)) * width);
  const sigH = Math.round(((sm.height || 100) / (sm.width || 300)) * width) || Math.round(width * 0.25);
  const gap = Math.round(width * 0.04);
  const height = photoH + gap + sigH;
  return sharp({ create: { width, height, channels: 3, background: '#ffffff' } })
    .composite([
      { input: await toSharp(photo).resize(width, photoH, { fit: 'contain', background: '#ffffff' }).jpeg().toBuffer(), top: 0, left: 0 },
      { input: await toSharp(signature).resize(width, sigH, { fit: 'contain', background: '#ffffff' }).jpeg().toBuffer(), top: photoH + gap, left: 0 },
    ])
    .jpeg({ quality: 92 })
    .toBuffer();
}

async function compressToKb(buffer, targetKb, format = 'jpg') {
  const target = num(targetKb, 20) * 1024;
  const meta = await toSharp(buffer).metadata();
  let best = null;
  const encode = async (quality, scale = 1) => {
    let img = toSharp(buffer);
    if (scale < 1) img = img.resize(Math.max(1, Math.round((meta.width || 300) * scale)));
    if (format === 'png') return img.png({ compressionLevel: 9, palette: true, quality }).toBuffer();
    if (format === 'webp') return img.webp({ quality }).toBuffer();
    return img.jpeg({ quality, mozjpeg: true }).toBuffer();
  };
  for (const q of [92, 85, 75, 65, 55, 45, 35, 25, 18, 12, 8]) {
    let out = await encode(q);
    if (out.length <= target) return out;
    if (!best || out.length < best.length) best = out;
    for (const scale of [0.9, 0.8, 0.7, 0.6, 0.5]) {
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
  const meta = await toSharp(buffer).metadata();
  let w = pixelsFor(opts.width, opts.unit, opts.dpi);
  let h = pixelsFor(opts.height, opts.unit, opts.dpi);
  if (!w && !h) {
    const scale = num(opts.scale, 1);
    w = Math.round((meta.width || 300) * scale);
    h = Math.round((meta.height || 300) * scale);
  }
  w = w || Math.round(((meta.height || 300) / (meta.width || 300)) * h);
  h = h || Math.round(((meta.width || 300) / (meta.height || 300)) * w);
  let out = await toSharp(buffer)
    .resize(w, h, { fit: 'cover', position: 'attention', background: '#ffffff' })
    .withMetadata({ density: num(opts.dpi, 200) })
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
  if (opts.targetKb) out = await compressToKb(out, opts.targetKb, 'jpg');
  return out;
}

async function convert(buffer, format = 'PNG') {
  const f = String(format).toLowerCase();
  if (f === 'jpg' || f === 'jpeg') return toSharp(buffer).flatten({ background: '#ffffff' }).jpeg({ quality: 92, mozjpeg: true }).toBuffer();
  if (f === 'webp') return toSharp(buffer).webp({ quality: 92 }).toBuffer();
  if (f === 'gif') return toSharp(buffer).gif().toBuffer();
  if (f === 'heic') return toSharp(buffer).png().toBuffer(); // HEIC encoding is not available in sharp; PNG is returned
  return toSharp(buffer).png({ compressionLevel: 9 }).toBuffer();
}

async function removeBackground(buffer) {
  const { data, info } = await toSharp(buffer)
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
  const cut = await toSharp(buffer).resize(413, 531, { fit: 'cover', position: 'attention' }).jpeg({ quality: 92 }).toBuffer();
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
      parts.push(`<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${String(layer.data).replace(/^data:[^;]+;base64,/, '')}"/>`);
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
    ? `<image x="250" y="180" width="260" height="300" preserveAspectRatio="xMidYMid slice" href="data:image/png;base64,${(await toSharp(photoBuffer).png().toBuffer()).toString('base64')}"/>`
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
    <text x="380" y="1140" font-family="Arial" font-size="20" text-anchor="middle" fill="${t.text}">${esc(data.validUntil ? `VALID: ${data.validUntil}` : 'BHARATJOBRESULT.COM')}</text>
  </svg>`;
  return sharp(Buffer.from(svg), { density: 150 }).png().toBuffer();
}

module.exports = {
  normalize, overlayNameDate, joinPhotoSignature, compressToKb, resizeExact, convert,
  removeBackground, passportSheet, poster, idCardPng, pixelsFor, toSharp,
};
