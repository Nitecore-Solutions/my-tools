'use strict';

const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const sharp = require('sharp');
const image = require('./image');

// pdf-to-img resolves pdfjs-dist/package.json and loads node-canvas dynamically;
// static requires ensure Vercel's file tracer bundles them into the serverless function.
require('pdfjs-dist/package.json');
require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs');
require('canvas');

const PAGE_SIZES = {
  A4: [595.28, 841.89],
  A5: [419.53, 595.28],
  Letter: [612, 792],
};

const ascii = (s) => String(s ?? '').replace(/[^\x20-\x7E]/g, '').slice(0, 400);
const color = (hex, fallback = '#111827') => {
  const h = String(hex || fallback).replace('#', '');
  const v = /^[0-9a-fA-F]{6}$/.test(h) ? h : '111827';
  return rgb(parseInt(v.slice(0, 2), 16) / 255, parseInt(v.slice(2, 4), 16) / 255, parseInt(v.slice(4, 6), 16) / 255);
};

async function imagesToPdf(buffers = [], opts = {}) {
  const pdf = await PDFDocument.create();
  let [pw, ph] = PAGE_SIZES[opts.pageSize] || PAGE_SIZES.A4;
  if (opts.orientation === 'Landscape') [pw, ph] = [ph, pw];
  const margin = (Number(opts.margin) || 10) * 2.8346;
  for (const buf of buffers) {
    const meta = await sharp(buf).metadata();
    const isJpeg = /jpeg|jpg/i.test(meta.format || '');
    const embedded = isJpeg ? await pdf.embedJpg(buf) : await pdf.embedPng(await sharp(buf).png().toBuffer());
    const scale = Math.min((pw - margin * 2) / embedded.width, (ph - margin * 2) / embedded.height, 1);
    const w = embedded.width * scale, h = embedded.height * scale;
    const page = pdf.addPage([pw, ph]);
    page.drawImage(embedded, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
  }
  if (!buffers.length) pdf.addPage([pw, ph]);
  return Buffer.from(await pdf.save({ useObjectStreams: true }));
}

async function pdfToImages(buffer, format = 'PNG') {
  const { pdf: pdfToImg } = await import('pdf-to-img');
  const doc = await pdfToImg(Buffer.from(buffer));
  const out = [];
  for await (const page of doc) {
    out.push(await image.convert(page, format));
  }
  return out;
}

async function compressPdf(buffer, targetKb = 200) {
  const pages = await pdfToImages(buffer, 'JPG');
  const perPage = Math.max(8, Math.round(Number(targetKb) / Math.max(1, pages.length)));
  const compressed = await Promise.all(pages.map((p) => image.compressToKb(p, perPage, 'jpg')));
  return imagesToPdf(compressed, { pageSize: 'A4', orientation: 'Portrait', margin: 0 });
}

async function editPdf(buffer, edits = {}) {
  const pdf = await PDFDocument.load(buffer);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pages = pdf.getPages();
  const page = pages[0];
  const { width, height } = page.getSize();
  for (const t of edits.texts || []) {
    page.drawText(ascii(t.text), {
      x: Number(t.x) || 40, y: height - (Number(t.y) || 60),
      size: Number(t.size) || 14, font: t.bold ? bold : font,
      color: color(t.color),
    });
  }
  for (const r of edits.shapes || []) {
    const common = { x: Number(r.x) || 40, y: height - (Number(r.y) || 60), width: Number(r.w) || 120, height: Number(r.h) || 60 };
    if (r.type === 'circle') {
      page.drawEllipse({ ...common, x: common.x + common.width / 2, y: common.y + common.height / 2, xScale: common.width / 2, yScale: common.height / 2, borderColor: color(r.color), borderWidth: 2 });
    } else {
      page.drawRectangle({ ...common, borderColor: color(r.color), borderWidth: 2 });
    }
  }
  for (const s of edits.signatures || []) {
    if (!s.data) continue;
    const png = Buffer.from(String(s.data).replace(/^data:[^;]+;base64,/, ''), 'base64');
    const img = await pdf.embedPng(png);
    page.drawImage(img, { x: Number(s.x) || 40, y: height - (Number(s.y) || 100), width: Number(s.w) || 160, height: Number(s.h) || 60 });
  }
  return Buffer.from(await pdf.save({ useObjectStreams: true }));
}

function section(page, font, bold, title, lines, y, accent) {
  const { width } = page.getSize();
  page.drawRectangle({ x: 40, y, width: width - 80, height: 26, color: color(accent) });
  page.drawText(ascii(title), { x: 48, y: y + 9, size: 12, font: bold, color: rgb(1, 1, 1) });
  let cursor = y - 24;
  for (const line of lines.filter(Boolean)) {
    if (cursor < 60) break;
    page.drawText(ascii(line), { x: 48, y: cursor, size: 10, font, color: rgb(0.1, 0.1, 0.12) });
    cursor -= 16;
  }
  return cursor - 12;
}

async function resumePdf(data = {}, designId = 1) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const designs = { 1: '#FACC15', 2: '#1E3A8A', 3: '#0F766E', 4: '#0F172A', 5: '#6B7280', 6: '#059669' };
  const accent = designs[Number(designId)] || '#FACC15';
  let page = pdf.addPage([595, 842]);
  page.drawRectangle({ x: 0, y: 792, width: 595, height: 50, color: color(accent) });
  page.drawText(ascii(data.name || 'YOUR NAME'), { x: 40, y: 808, size: 24, font: bold, color: rgb(1, 1, 1) });
  page.drawText(ascii([data.email, data.phone, data.address].filter(Boolean).join('  |  ')), { x: 40, y: 770, size: 10, font, color: rgb(1, 1, 1) });
  let y = 740;
  const sections = [
    ['CAREER OBJECTIVE', [data.objective]],
    ['EDUCATION QUALIFICATION', (data.education || []).map((e) => `${e.exam || ''} | ${e.board || ''} | ${e.year || ''} | ${e.percent || ''}`)],
    ['SKILLS', [data.skills]],
    ['COURSE CERTIFICATIONS', (data.certifications || []).map((c) => typeof c === 'string' ? c : c.name)],
    ['WORK EXPERIENCE', (data.experience || []).map((e) => `${e.role || ''} | ${e.company || ''} | ${e.duration || ''}`)],
    ['PROJECTS', (data.projects || []).map((p) => typeof p === 'string' ? p : p.name)],
    ['PERSONAL DETAILS', [`Father: ${data.fatherName || ''}`, `DOB: ${data.dob || ''}`, `Gender: ${data.gender || ''}`, `Nationality: ${data.nationality || ''}`, `Languages: ${data.language || ''}`, `Religion: ${data.religion || ''}`, `Hobbies: ${data.hobbies || ''}`]],
    ['DECLARATION', [data.declaration || 'I hereby declare that the information provided above is true to the best of my knowledge and belief.']],
  ];
  for (const [title, lines] of sections) {
    if (y < 90) { page = pdf.addPage([595, 842]); y = 800; }
    y = section(page, font, bold, title, lines, y, accent);
  }
  return Buffer.from(await pdf.save({ useObjectStreams: true }));
}

async function biodataPdf(data = {}, template = 1, icon = 'Dharma Wheel') {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const accents = ['#7C3AED', '#059669', '#0D9488', '#1E3A8A'];
  const accent = accents[(Number(String(template).replace(/\D/g, '')) || 1) - 1] || accents[0];
  let y = 790;
  const addPage = () => { const p = pdf.addPage([595, 842]); return p; };
  let page = addPage();
  page.drawRectangle({ x: 0, y: 760, width: 595, height: 82, color: color(accent) });
  page.drawText(ascii(data.leftHeader || 'Shree Ganesh'), { x: 40, y: 808, size: 18, font: bold, color: rgb(1, 1, 1) });
  page.drawText(ascii(data.rightHeader || 'Bio Data'), { x: 400, y: 808, size: 18, font: bold, color: rgb(1, 1, 1) });
  page.drawText(ascii(icon), { x: 270, y: 808, size: 11, font, color: rgb(1, 1, 1) });
  const groups = [
    ['PERSONAL DETAILS', [`Full Name: ${data.fullName || ''}`, `Date of Birth: ${data.dob || ''}`, `Time of Birth: ${data.timeOfBirth || ''}`, `Place of Birth: ${data.placeOfBirth || ''}`, `Gotra: ${data.gotra || ''}`, `Hobbies: ${data.hobbies || ''}`, `Complexion: ${data.complexion || ''}`, `Height: ${data.height || ''}`, `Religion / Caste: ${data.religion || ''}`, `Education: ${data.education || ''}`, `Occupation: ${data.occupation || ''}`]],
    ['FAMILY DETAILS', [`Grandfather: ${data.grandfatherName || ''} (${data.grandfatherOccupation || ''})`, `Grandmother: ${data.grandmotherName || ''} (${data.grandmotherOccupation || ''})`, `Father: ${data.fatherName || ''} (${data.fatherOccupation || ''})`, `Mother: ${data.motherName || ''} (${data.motherOccupation || ''})`]],
    ['CONTACT DETAILS', [`Phone: ${data.phone || ''}`, `Email: ${data.email || ''}`, `Address: ${data.address || ''}`]],
  ];
  for (const [title, lines] of groups) {
    if (y < 120) { page = addPage(); y = 800; }
    y = section(page, font, bold, title, lines, y, accent);
  }
  return Buffer.from(await pdf.save({ useObjectStreams: true }));
}

async function idCardPdf(data = {}, template = 'College') {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const themes = { 'College': '#B91C1C', 'Sch Blue': '#1D4ED8', 'Sch Green': '#14532D', 'Inter Blue': '#1E3A8A', 'Press ID': '#B91C1C' };
  const accent = themes[template] || '#B91C1C';
  page.drawRectangle({ x: 30, y: 620, width: 535, height: 180, color: color(accent) });
  page.drawText(ascii(data.schoolName || data.institute || 'INSTITUTE'), { x: 60, y: 750, size: 22, font: bold, color: rgb(1, 1, 1) });
  page.drawText(ascii(data.place || ''), { x: 60, y: 715, size: 12, font, color: rgb(1, 1, 1) });
  page.drawText(ascii(data.name || 'STUDENT NAME'), { x: 60, y: 670, size: 20, font: bold, color: rgb(1, 1, 1) });
  const rows = [['Father Name', data.fatherName], ['Class / Course', data.className || data.course], ['DOB', data.dob], ['Phone', data.phone], ['Address', data.address], ['ID Number', data.idNumber], ['Session', data.session], ['Valid Until', data.validUntil]];
  rows.forEach(([k, v], i) => page.drawText(ascii(`${k}: ${v || ''}`), { x: 60, y: 560 - i * 28, size: 12, font, color: rgb(0.1, 0.1, 0.12) }));
  return Buffer.from(await pdf.save({ useObjectStreams: true }));
}

module.exports = { imagesToPdf, pdfToImages, compressPdf, editPdf, resumePdf, biodataPdf, idCardPdf, PAGE_SIZES };
