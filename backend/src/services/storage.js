'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const config = require('../config');

let cloudinary = null;
if (config.cloudinary.enabled) {
  const { v2 } = require('cloudinary');
  v2.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
  cloudinary = v2;
}

// Serverless filesystems (Vercel) are read-only; Cloudinary handles all output
// storage there, so local directory creation must never crash module load.
try {
  fs.mkdirSync(config.uploadDir, { recursive: true });
  fs.mkdirSync(path.dirname(config.jobFile), { recursive: true });
} catch {
  /* read-only filesystem — Cloudinary is the active provider */
}

const mimeFor = (ext) => ({
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  gif: 'image/gif', pdf: 'application/pdf', heic: 'image/heic', heif: 'image/heif',
  avif: 'image/avif', tiff: 'image/tiff', tif: 'image/tiff', bmp: 'image/bmp', ico: 'image/x-icon',
  svg: 'image/svg+xml', jxl: 'image/jxl',
}[String(ext).toLowerCase()] || 'application/octet-stream');

async function uploadBuffer(buffer, { ext = 'png', folder = 'outputs', name, baseUrl } = {}) {
  const cleanExt = String(ext).toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const base = String(name || 'output').replace(/[^a-zA-Z0-9-_]/g, '_').slice(0, 60);
  if (cloudinary) {
    const result = await cloudinary.uploader.upload(
      `data:${mimeFor(cleanExt)};base64,${buffer.toString('base64')}`,
      {
        folder: `${config.cloudinary.folder}/${folder}`,
        // Keep extension out of raw public_id: Cloudinary requires signed
        // delivery for raw URLs ending in a file extension.
        public_id: `${base}-${crypto.randomUUID().slice(0, 8)}`,
        resource_type: cleanExt === 'pdf' ? 'raw' : 'image',
        overwrite: true,
        access_mode: 'public',
      },
    );
    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
      bytes: buffer.length,
      mime: mimeFor(cleanExt),
    };
  }
  const filename = `${folder}-${base}-${crypto.randomUUID()}.${cleanExt}`;
  let dest = path.join(config.uploadDir, filename);
  try {
    fs.mkdirSync(config.uploadDir, { recursive: true });
    fs.writeFileSync(dest, buffer);
  } catch {
    dest = path.join(require('node:os').tmpdir(), filename);
    fs.writeFileSync(dest, buffer);
  }
  return {
    url: `${baseUrl || config.publicBase}/files/${filename}`,
    publicId: filename,
    provider: 'local',
    bytes: buffer.length,
    mime: mimeFor(cleanExt),
    localPath: dest,
  };
}

async function remove(publicId, provider) {
  if (provider === 'cloudinary' && cloudinary && publicId) {
    try { await cloudinary.uploader.destroy(publicId); } catch { /* best effort */ }
    return;
  }
  if (publicId) {
    const safe = path.basename(publicId);
    try { fs.unlinkSync(path.join(config.uploadDir, safe)); } catch { /* already gone */ }
  }
}

module.exports = { uploadBuffer, remove, mimeFor, provider: cloudinary ? 'cloudinary' : 'local' };
