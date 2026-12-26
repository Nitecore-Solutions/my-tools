'use strict';

const catalog = require('../catalog');
const image = require('./image');
const pdf = require('./pdf');

const first = (files, key) => (files?.[key]?.[0] || files?.file?.[0] || files?.files?.[0] || null);
const pick = (body, key, fallback) => {
  const v = body?.[key];
  return v === undefined || v === null || v === '' ? fallback : v;
};
const kb = (v, def) => {
  const n = Number(String(v ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : def;
};
const jsonField = (body, key, fallback) => {
  const raw = pick(body, key);
  if (!raw) return fallback;
  try { return typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return fallback; }
};

const OUTPUT_NAMES = {
  'add-name-date': 'name-date-photo',
  'join-photo-signature': 'photo-signature',
  'image-to-pdf': 'converted',
  'passport-photo': 'passport-photo-sheet',
  'image-to-20kb': 'resized',
  'compress-pdf': 'compressed',
  'image-resizer': 'resized',
  'mb-to-kb': 'resized',
  'change-image-format': 'converted',
  'signature-resizer': 'resized-signature',
  'remove-background': 'background-removed',
  'jpg-converter': 'converted',
  'pdf-editor': 'edited',
  'resume-maker': 'resume',
  'marriage-bio-data': 'bio-data',
  'online-id-card-maker': 'id-card',
  'poster-editor': 'poster',
};

function ageBetween(dob, reference) {
  const a = new Date(dob), b = reference ? new Date(reference) : new Date();
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) throw new Error('Invalid date');
  let years = b.getFullYear() - a.getFullYear();
  let months = b.getMonth() - a.getMonth();
  let days = b.getDate() - a.getDate();
  if (days < 0) { months--; days += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
  if (months < 0) { years--; months += 12; }
  const totalDays = Math.floor((b - a) / 86_400_000);
  const next = new Date(a.getFullYear() + years + 1, a.getMonth(), a.getDate());
  return {
    years, months, days, totalDays, weeks: Math.floor(totalDays / 7),
    hours: Math.floor(totalDays * 24),
    nextBirthday: next.toISOString().slice(0, 10),
    daysUntilBirthday: Math.ceil((next - b) / 86_400_000),
    reference: b.toISOString().slice(0, 10),
  };
}

function typingResult(body) {
  const lesson = catalog.typingLessons.find((l) => l.no === Number(pick(body, 'lesson', 1))) || catalog.typingLessons[0];
  const target = String(pick(body, 'text', lesson.text));
  const typed = String(pick(body, 'typed', ''));
  const seconds = Math.max(1, Number(pick(body, 'seconds', 60)));
  let correct = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) correct++;
  const accuracy = target.length ? Math.round((correct / target.length) * 100) : 0;
  const minutes = seconds / 60;
  return {
    lesson: lesson.no, title: lesson.title, target, typed,
    correct, incorrect: Math.max(0, typed.length - correct),
    accuracy: Math.min(100, accuracy),
    wpm: Math.round((correct / 5) / minutes),
    rawWpm: Math.round((typed.length / 5) / minutes),
    durationSeconds: seconds,
  };
}

async function processTool(id, { files = {}, body = {} } = {}) {
  const tool = catalog.get(id);
  if (!tool) throw Object.assign(new Error(`Unknown tool: ${id}`), { status: 404 });
  const out = (buffer, ext, name) => ({ buffer, ext, name: name || `${OUTPUT_NAMES[id] || id}.${ext}` });

  switch (id) {
    case 'add-name-date': {
      const img = first(files, 'image') || first(files, 'images');
      if (!img) throw Object.assign(new Error('Image is required'), { status: 400 });
      return { outputs: [out(await image.overlayNameDate(img.buffer, { name: pick(body, 'name', ''), date: pick(body, 'date', '') }), 'jpg')] };
    }
    case 'photo-signature-joiner': {
      const p = first(files, 'photo') || first(files, 'image');
      const s = first(files, 'signature') || first(files, 'file');
      if (!p || !s) throw Object.assign(new Error('Candidate photo and signature are required'), { status: 400 });
      return { outputs: [out(await image.joinPhotoSignature(p.buffer, s.buffer), 'jpg')] };
    }
    case 'image-to-pdf': {
      const imgs = files.images || files.files || files.image || [];
      if (!imgs.length) throw Object.assign(new Error('At least one image is required'), { status: 400 });
      const buffers = await Promise.all(imgs.map((f) => image.normalize(f.buffer)));
      return { outputs: [out(await pdf.imagesToPdf(buffers, body), 'pdf')] };
    }
    case 'age-calculator': {
      const dob = pick(body, 'dob', body.dateOfBirth);
      if (!dob) throw Object.assign(new Error('Date of birth is required'), { status: 400 });
      return { result: ageBetween(dob, pick(body, 'reference', body.today)) };
    }
    case 'passport-size-photo': {
      const img = first(files, 'image');
      if (!img) throw Object.assign(new Error('Image is required'), { status: 400 });
      return { outputs: [out(await image.passportSheet(img.buffer), 'png')] };
    }
    case 'image-to-20kb': {
      const img = first(files, 'image');
      if (!img) throw Object.assign(new Error('Image is required'), { status: 400 });
      const target = kb(pick(body, 'targetKb', body.size), 20);
      const ext = image.canonicalExt(pick(body, 'format', 'JPG'));
      return { outputs: [out(await image.compressToKb(img.buffer, target, ext), ext)] };
    }
    case 'pdf-to-jpg': {
      const doc = first(files, 'pdf') || first(files, 'file');
      if (!doc) throw Object.assign(new Error('PDF is required'), { status: 400 });
      const ext = image.canonicalExt(pick(body, 'format', 'PNG'));
      const imgs = await pdf.pdfToImages(doc.buffer, ext);
      return { outputs: imgs.map((b, i) => out(b, ext, `page-${i + 1}.${ext}`)) };
    }
    case 'compress-pdf': {
      const doc = first(files, 'pdf') || first(files, 'file');
      if (!doc) throw Object.assign(new Error('PDF is required'), { status: 400 });
      return { outputs: [out(await pdf.compressPdf(doc.buffer, kb(pick(body, 'targetKb'), 200)), 'pdf')] };
    }
    case 'image-resizer':
    case 'mb-to-kb':
    case 'signature-resizer': {
      const img = first(files, 'image') || first(files, 'files');
      if (!img) throw Object.assign(new Error('Image is required'), { status: 400 });
      const preset = id === 'signature-resizer' ? { width: 140, height: 60, unit: 'Pixels', dpi: 200, targetKb: 15 } : {};
      const ext = image.canonicalExt(pick(body, 'format', 'JPG'));
      const opts = {
        width: pick(body, 'width', preset.width), height: pick(body, 'height', preset.height),
        unit: pick(body, 'unit', preset.unit || 'Pixels'), dpi: pick(body, 'dpi', preset.dpi || 200),
        targetKb: kb(pick(body, 'targetKb'), preset.targetKb), format: ext,
      };
      const buf = await image.resizeExact(img.buffer, opts);
      let final = buf;
      if (id === 'signature-resizer' && opts.targetKb) final = await image.compressToKb(buf, opts.targetKb, ext);
      const base = String(pick(body, 'filename', OUTPUT_NAMES[id]) || OUTPUT_NAMES[id]).replace(/\.[^.]+$/, '');
      return { outputs: [out(final, ext, `${base}.${ext}`)] };
    }
    case 'change-image-format':
    case 'jpg-converter': {
      const img = first(files, 'image') || first(files, 'files');
      if (!img) throw Object.assign(new Error('Image is required'), { status: 400 });
      const ext = image.canonicalExt(tool.fixedFormat || pick(body, 'format', 'PNG'));
      return { outputs: [out(await image.convert(img.buffer, ext), ext)] };
    }
    case 'remove-background': {
      const img = first(files, 'image');
      if (!img) throw Object.assign(new Error('Image is required'), { status: 400 });
      return { outputs: [out(await image.removeBackground(img.buffer), 'png')] };
    }
    case 'pdf-editor': {
      const doc = first(files, 'pdf') || first(files, 'file');
      if (!doc) throw Object.assign(new Error('PDF is required'), { status: 400 });
      return { outputs: [out(await pdf.editPdf(doc.buffer, jsonField(body, 'edits', {})), 'pdf')] };
    }
    case 'poster-editor': {
      const layers = jsonField(body, 'layers', []);
      const buf = await image.poster(layers, pick(body, 'background', '#111827'), Number(pick(body, 'width', 800)), Number(pick(body, 'height', 1200)));
      return { outputs: [out(buf, 'png')] };
    }
    case 'resume-maker': {
      const data = jsonField(body, 'data', body);
      return { outputs: [out(await pdf.resumePdf(data, pick(body, 'design', 1)), 'pdf')] };
    }
    case 'marriage-bio-data': {
      const data = jsonField(body, 'data', body);
      return { outputs: [out(await pdf.biodataPdf(data, pick(body, 'template', 'Bio Data 1'), pick(body, 'icon', 'Dharma Wheel')), 'pdf')] };
    }
    case 'online-id-card-maker': {
      const data = jsonField(body, 'data', body);
      const template = pick(body, 'template', 'College');
      const photo = first(files, 'photo') || first(files, 'image');
      const outputs = [out(await pdf.idCardPdf(data, template), 'pdf')];
      if (photo) outputs.push(out(await image.idCardPng(data, template, photo.buffer), 'png'));
      return { outputs };
    }
    case 'typing-test': return { result: typingResult(body) };
    case 'nsdl-pan-signature':
    case 'nsdl-pan-photo':
    case 'rrb-signature':
    case 'rrb-photo':
    case 'upsc-photo':
    case 'ssc-signature': {
      const img = first(files, 'image') || first(files, 'files');
      if (!img) throw Object.assign(new Error('Image is required'), { status: 400 });
      const p = tool.preset || {};
      const opts = {
        width: pick(body, 'width', p.width), height: pick(body, 'height', p.height),
        unit: pick(body, 'unit', p.unit), dpi: pick(body, 'dpi', p.dpi),
        targetKb: kb(pick(body, 'targetKb'), p.targetKb),
      };
      return { outputs: [out(await image.resizeExact(img.buffer, opts), 'jpg')] };
    }
    default: throw Object.assign(new Error(`Tool not implemented: ${id}`), { status: 501 });
  }
}

module.exports = { processTool, ageBetween, typingResult };
