'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { PDFDocument, StandardFonts } = require('pdf-lib');
const { createApp } = require('../src/server');
const store = require('../src/store');
const image = require('../src/services/image');

const app = createApp();
let server;
let base;

async function makeImage(color = '#4F46E5', w = 600, h = 800) {
  return sharp({ create: { width: w, height: h, channels: 3, background: color } }).jpeg({ quality: 92 }).toBuffer();
}

async function makePdf() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText('Nitecore Studio - sample PDF', { x: 40, y: 780, size: 18, font });
  return Buffer.from(await doc.save());
}

function form(fields = {}, files = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) if (v !== undefined && v !== null) fd.append(k, String(v));
  for (const [k, v] of Object.entries(files)) {
    const list = Array.isArray(v) ? v : [v];
    for (const item of list) {
      const filename = item.filename || `${k}.${item.ext || 'png'}`;
      fd.append(k, new Blob([item.buffer], { type: item.mime || 'application/octet-stream' }), filename);
    }
  }
  return fd;
}

async function post(id, fields, files) {
  const res = await fetch(`${base}/api/tools/${id}`, { method: 'POST', body: form(fields, files) });
  const json = await res.json();
  assert.equal(res.status, 200, `${id}: ${JSON.stringify(json)}`);
  return json;
}

async function verifyOutputs(json, expectedExt) {
  assert.ok(Array.isArray(json.outputs) && json.outputs.length > 0, 'outputs must not be empty');
  assert.ok(json.jobId, 'jobId must be returned');
  for (const o of json.outputs) {
    const res = await fetch(o.url);
    assert.equal(res.status, 200, `output ${o.url} must be fetchable`);
    const buf = Buffer.from(await res.arrayBuffer());
    assert.ok(buf.length > 100, `output ${o.name} must be non-empty`);
    if (expectedExt) assert.ok(o.name.endsWith(expectedExt), `${o.name} should end with ${expectedExt}`);
    if (o.name.endsWith('.png') || o.name.endsWith('.jpg') || o.name.endsWith('.jpeg') || o.name.endsWith('.webp')) {
      const meta = await sharp(buf).metadata();
      assert.ok(meta.width > 0 && meta.height > 0, `${o.name} must be a valid image`);
    }
    if (o.name.endsWith('.pdf')) assert.equal(buf.subarray(0, 4).toString(), '%PDF', 'must be a PDF');
  }
}

test.before(async () => {
  await app.ready;
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await store.close();
});

test('catalog and health', async () => {
  const health = await (await fetch(`${base}/api/health`)).json();
  assert.equal(health.ok, true);
  assert.equal(health.tools, 26);
  const cat = await (await fetch(`${base}/api/tools`)).json();
  assert.equal(cat.tools.length, 26);
  assert.equal(cat.categories.length, 5);
  assert.equal(cat.quickFilters.length, 3);
  const filtered = await (await fetch(`${base}/api/tools?category=govt`)).json();
  assert.equal(filtered.tools.length, 6);
  const search = await (await fetch(`${base}/api/tools?q=signature`)).json();
  assert.ok(search.tools.length >= 5);
  const single = await (await fetch(`${base}/api/tools/rrb-photo`)).json();
  assert.equal(single.tool.id, 'rrb-photo');
});

test('add name & date', async () => {
  const img = await makeImage();
  const json = await post('add-name-date', { name: 'James A. Roberts', date: '12-11-2023' }, { image: { buffer: img, ext: 'jpg' } });
  await verifyOutputs(json, '.jpg');
});

test('photo signature joiner', async () => {
  const json = await post('photo-signature-joiner', {}, {
    photo: { buffer: await makeImage('#ffffff', 300, 400), ext: 'jpg' },
    signature: { buffer: await makeImage('#ffffff', 300, 80), ext: 'jpg' },
  });
  await verifyOutputs(json, '.jpg');
});

test('image to pdf with layout settings', async () => {
  const img = await makeImage();
  const json = await post('image-to-pdf', { pageSize: 'A4', orientation: 'Portrait', margin: 10 }, { images: [{ buffer: img, ext: 'jpg' }, { buffer: img, ext: 'jpg' }] });
  await verifyOutputs(json, '.pdf');
});

test('age calculator', async () => {
  const json = await post('age-calculator', { dob: '2000-12-10', reference: '2026-12-12' });
  assert.equal(json.result.years, 26);
  assert.equal(json.result.months, 0);
  assert.equal(json.result.days, 2);
  assert.ok(json.result.totalDays > 0);
  assert.ok(json.jobId);
});

test('passport photo sheet', async () => {
  const json = await post('passport-size-photo', {}, { image: { buffer: await makeImage(), ext: 'jpg' } });
  await verifyOutputs(json, '.png');
});

test('image to 20kb compresses under target', async () => {
  const json = await post('image-to-20kb', { targetKb: 20 }, { image: { buffer: await makeImage('#dbeafe'), ext: 'jpg' } });
  await verifyOutputs(json, '.jpg');
  const buf = Buffer.from(await (await fetch(json.outputs[0].url)).arrayBuffer());
  assert.ok(buf.length <= 20 * 1024 + 512, `size ${buf.length} should be near or under 20KB`);
});

test('pdf to image', async () => {
  const json = await post('pdf-to-jpg', { format: 'PNG' }, { pdf: { buffer: await makePdf(), ext: 'pdf', mime: 'application/pdf' } });
  await verifyOutputs(json, '.png');
});

test('compress pdf', async () => {
  const json = await post('compress-pdf', { targetKb: 200 }, { pdf: { buffer: await makePdf(), ext: 'pdf', mime: 'application/pdf' } });
  await verifyOutputs(json, '.pdf');
});

test('image resizer, mb-to-kb and signature resizer', async () => {
  const img = await makeImage();
  for (const [id, fields] of [
    ['image-resizer', { width: 300, height: 200, unit: 'Pixels', format: 'JPG' }],
    ['mb-to-kb', { width: 20, height: 30, unit: 'Mm', targetKb: 50 }],
    ['signature-resizer', { width: 140, height: 60, dpi: 200, targetKb: 15, filename: 'my-signature' }],
  ]) {
    const json = await post(id, fields, { image: { buffer: img, ext: 'jpg' } });
    await verifyOutputs(json, '.jpg');
    const meta = await sharp(Buffer.from(await (await fetch(json.outputs[0].url)).arrayBuffer())).metadata();
    assert.ok(meta.width > 0 && meta.height > 0);
  }
});

test('convert image format and jpg converter', async () => {
  const img = await makeImage();
  const a = await post('change-image-format', { format: 'PNG' }, { image: { buffer: img, ext: 'jpg' } });
  await verifyOutputs(a, '.png');
  const b = await post('jpg-converter', {}, { image: { buffer: img, ext: 'jpg' } });
  await verifyOutputs(b, '.jpg');
});

test('remove background', async () => {
  const json = await post('remove-background', {}, { image: { buffer: await makeImage('#ffffff', 300, 300), ext: 'jpg' } });
  await verifyOutputs(json, '.png');
});

test('pdf editor', async () => {
  const edits = { texts: [{ text: 'Signed by candidate', x: 50, y: 50, size: 14 }], shapes: [{ type: 'circle', x: 40, y: 100, w: 60, h: 60 }] };
  const json = await post('pdf-editor', { edits: JSON.stringify(edits) }, { pdf: { buffer: await makePdf(), ext: 'pdf', mime: 'application/pdf' } });
  await verifyOutputs(json, '.pdf');
});

test('poster editor', async () => {
  const layers = [
    { type: 'text', text: 'NITECORE STUDIO', x: 40, y: 80, fontSize: 54, bold: true, color: '#FFFFFF' },
    { type: 'rectangle', x: 40, y: 180, w: 720, h: 8, color: '#FACC15' },
  ];
  const json = await post('poster-editor', { layers: JSON.stringify(layers), background: '#111827' });
  await verifyOutputs(json, '.png');
});

test('resume maker with all 6 designs', async () => {
  const data = {
    name: 'SUMIT KUMAR', email: 'sumit@example.com', phone: '+91 9900012345', address: 'Varanasi, UP',
    objective: 'Seeking a challenging role.', education: [{ exam: 'B.Tech', board: 'UPES', year: '2024', percent: '78%' }],
    skills: 'MS Word, MS Excel', fatherName: 'Sandeep Singh', dob: '12/12/2004', gender: 'Male',
  };
  for (const design of [1, 2, 3, 4, 5, 6]) {
    const json = await post('resume-maker', { design, data: JSON.stringify(data) });
    await verifyOutputs(json, '.pdf');
  }
});

test('typing test', async () => {
  const json = await post('typing-test', { lesson: 4, typed: 'the quick brown fox jumps', seconds: 60 });
  assert.equal(json.result.lesson, 4);
  assert.equal(json.result.wpm > 0, true);
  assert.equal(json.result.accuracy > 0, true);
});

test('marriage bio data with templates and icons', async () => {
  const data = { fullName: 'SUMIT KUMAR', fatherName: 'Sandeep Singh', dob: '12/12/2004', phone: '+91 9900012345', address: 'Varanasi, UP' };
  for (const template of ['Bio Data 1', 'Bio Data 2', 'Bio Data 3', 'Bio Data 4']) {
    const json = await post('marriage-bio-data', { template, icon: 'Dharma Wheel', data: JSON.stringify(data) });
    await verifyOutputs(json, '.pdf');
  }
});

test('online id card maker with all 5 templates', async () => {
  const data = { schoolName: 'JAYPURIYA PUBLIC SCHOOL', place: 'Varanasi', session: '2025-26', idNumber: 'S004', name: 'SUMIT KUMAR', fatherName: 'Sandeep Singh', className: '6 - B', dob: '12/12/2014', phone: '+91 9900012345' };
  for (const template of ['College', 'Sch Blue', 'Sch Green', 'Inter Blue', 'Press ID']) {
    const json = await post('online-id-card-maker', { template, data: JSON.stringify(data) }, { photo: { buffer: await makeImage('#ffffff', 200, 250), ext: 'jpg' } });
    await verifyOutputs(json);
    assert.equal(json.outputs.length, 2);
  }
});

test('all six govt resizers', async () => {
  for (const id of ['nsdl-pan-signature', 'nsdl-pan-photo', 'rrb-signature', 'rrb-photo', 'upsc-photo', 'ssc-signature']) {
    const json = await post(id, {}, { image: { buffer: await makeImage('#ffffff', 800, 600), ext: 'jpg' } });
    await verifyOutputs(json, '.jpg');
  }
});

test('job lookup and history', async () => {
  const json = await post('age-calculator', { dob: '1999-01-01' });
  const job = await (await fetch(`${base}/api/jobs/${json.jobId}`)).json();
  assert.equal(job.job.toolId, 'age-calculator');
  const history = await (await fetch(`${base}/api/history?limit=5`)).json();
  assert.ok(history.items.length >= 5);
  assert.ok(history.total >= history.items.length);
});

test('all supported input image formats are accepted', async () => {
  const base = await makeImage('#4F46E5', 120, 120);
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="indigo"/></svg>');
  const inputs = {};
  for (const ext of ['jpg', 'png', 'webp', 'gif', 'avif', 'tiff', 'bmp', 'ico', 'heic']) {
    inputs[ext] = { buffer: await image.convert(base, ext), ext };
  }
  inputs.svg = { buffer: svg, ext: 'svg' };
  for (const [ext, file] of Object.entries(inputs)) {
    const json = await post('add-name-date', { name: `TEST ${ext}`, date: '12-11-2023' }, { image: file });
    await verifyOutputs(json, '.jpg');
  }
});

test('all supported output image formats are produced', async () => {
  const base = await makeImage('#22C55E', 120, 120);
  for (const fmt of image.SUPPORTED_FORMATS) {
    const ext = image.canonicalExt(fmt);
    const json = await post('change-image-format', { format: fmt }, { image: { buffer: base, ext: 'jpg' } });
    await verifyOutputs(json, `.${ext}`);
    const buf = Buffer.from(await (await fetch(json.outputs[0].url)).arrayBuffer());
    if (ext === 'bmp') assert.equal(buf.subarray(0, 2).toString(), 'BM', 'BMP magic bytes');
    else if (ext === 'ico') assert.equal(buf.readUInt16LE(2), 1, 'ICO type');
    else {
      const meta = await sharp(buf).metadata();
      assert.ok(meta.width > 0 && meta.height > 0, `${ext} must be a valid image`);
    }
  }
});

test('format selection works across resizer and PDF-to-image tools', async () => {
  const img = await makeImage('#F59E0B', 200, 150);
  const resized = await post('image-resizer', { width: 100, height: 80, format: 'PNG' }, { image: { buffer: img, ext: 'jpg' } });
  await verifyOutputs(resized, '.png');
  const small = await post('image-to-20kb', { targetKb: 20, format: 'WEBP' }, { image: { buffer: img, ext: 'jpg' } });
  await verifyOutputs(small, '.webp');
  const pages = await post('pdf-to-jpg', { format: 'AVIF' }, { pdf: { buffer: await makePdf(), ext: 'pdf', mime: 'application/pdf' } });
  await verifyOutputs(pages, '.avif');
});

test('validation errors return 400', async () => {
  const res = await fetch(`${base}/api/tools/add-name-date`, { method: 'POST', body: form({}, {}) });
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /Upload Image.*required/i);
  const img = await makeImage();
  const res2 = await fetch(`${base}/api/tools/add-name-date`, {
    method: 'POST', body: form({}, { image: { buffer: img, ext: 'jpg' } }),
  });
  assert.equal(res2.status, 400);
  assert.match((await res2.json()).error, /Name.*required/i);
  const res2 = await fetch(`${base}/api/tools/does-not-exist`, { method: 'POST', body: form() });
  assert.equal(res2.status, 404);
});
