'use strict';

// Generates canonical "ready" template outputs from the app's own processors
// and uploads them to Cloudinary with stable public IDs.
// Run: node scripts/upload-templates.js   (from backend/)

require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const { v2: cloudinary } = require('cloudinary');
const config = require('../src/config');
const pdf = require('../src/services/pdf');
const image = require('../src/services/image');

if (!config.cloudinary.enabled) {
  console.error('Cloudinary credentials are not configured in backend/.env');
  process.exit(1);
}

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true,
});

const ROOT = config.cloudinary.folder || 'bharat-job-tool';
const uploaded = [];

async function put(buffer, ext, folder, name) {
  const isPdf = ext === 'pdf';
  const result = await cloudinary.uploader.upload(
    `data:${isPdf ? 'application/pdf' : 'image/png'};base64,${buffer.toString('base64')}`,
    {
      folder: `${ROOT}/${folder}`,
      public_id: name,
      resource_type: isPdf ? 'raw' : 'image',
      overwrite: true,
      access_mode: 'public',
    },
  );
  uploaded.push({ name: `${name}.${ext}`, url: result.secure_url, bytes: buffer.length });
  console.log(`UPLOADED ${folder}/${name}.${ext}  (${buffer.length} bytes)`);
}

async function main() {
  const resumeData = {
    name: 'SUMIT KUMAR',
    email: 'sumit@example.com',
    phone: '+91 9900012345',
    address: 'Varanasi, UP',
    objective: 'Seeking a challenging role where I can apply my technical and organisational skills.',
    education: [{ exam: 'B.Tech', board: 'UPES', year: '2024', percent: '78%' }],
    skills: 'MS Word, MS Excel, Communication',
    certifications: ['Computer Foundations'],
    experience: [{ role: 'Junior Associate', company: 'Nitecore Solutions', duration: '1 year' }],
    projects: ['Document Automation'],
    fatherName: 'Sandeep Singh',
    dob: '12/12/2004',
    gender: 'Male',
    nationality: 'Indian',
    language: 'Hindi, English',
    hobbies: 'Cricket, Travelling',
  };
  for (let design = 1; design <= 6; design++) {
    await put(await pdf.resumePdf(resumeData, design), 'pdf', 'templates', `resume-design-${design}-pdf`);
  }

  const bioData = {
    leftHeader: 'Shree Ganesh',
    rightHeader: 'Bio Data',
    fullName: 'SUMIT KUMAR',
    dob: '12/12/2004',
    timeOfBirth: '10:30 AM',
    placeOfBirth: 'Varanasi, UP',
    gotra: 'Kashyap',
    hobbies: 'Reading, Travelling',
    complexion: 'Fair',
    height: "5'9\"",
    religion: 'Hindu / Brahmin',
    education: 'B.Tech',
    occupation: 'Software Engineer',
    grandfatherName: 'Ram Prasad',
    grandfatherOccupation: 'Retired',
    grandmotherName: 'Sita Devi',
    fatherName: 'Sandeep Singh',
    fatherOccupation: 'Business',
    motherName: 'Sunita Devi',
    phone: '+91 9900012345',
    email: 'sumit@example.com',
    address: 'Varanasi, UP',
  };
  for (let template = 1; template <= 4; template++) {
    await put(await pdf.biodataPdf(bioData, `Bio Data ${template}`, 'Dharma Wheel'), 'pdf', 'templates', `biodata-template-${template}-pdf`);
  }

  const idData = {
    schoolName: 'JAYPURIYA PUBLIC SCHOOL',
    place: 'Babirpur Chauraha, Varanasi',
    session: '2025-26',
    idNumber: 'S004',
    name: 'SUMIT KUMAR',
    fatherName: 'Sandeep Singh',
    className: '6 - B',
    dob: '12/12/2014',
    phone: '+91 9900012345',
    validUntil: 'JUNE 2029',
    address: 'Varanasi, UP',
  };
  const samplePhoto = await sharp({ create: { width: 200, height: 250, channels: 3, background: '#EEF2FF' } })
    .jpeg({ quality: 92 }).toBuffer();
  const themes = ['College', 'Sch Blue', 'Sch Green', 'Inter Blue', 'Press ID'];
  for (const theme of themes) {
    const slug = theme.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await put(await pdf.idCardPdf(idData, theme), 'pdf', 'templates', `id-card-${slug}-pdf`);
    await put(await image.idCardPng(idData, theme, samplePhoto), 'png', 'templates', `id-card-${slug}-png`);
  }

  await put(
    await image.poster(
      [
        { type: 'text', text: 'BHARAT JOB RESULT', x: 40, y: 80, fontSize: 54, bold: true, color: '#FFFFFF' },
        { type: 'rectangle', x: 40, y: 180, w: 720, h: 8, color: '#FACC15' },
        { type: 'text', text: 'PHOTO · SIGNATURE · DOCUMENT TOOLS', x: 40, y: 240, fontSize: 28, color: '#E5E7EB' },
      ],
      '#111827',
    ),
    'png', 'templates', 'poster-sample',
  );
  await put(await image.passportSheet(samplePhoto), 'png', 'templates', 'passport-photo-sheet');

  const brandDir = path.resolve(__dirname, '..', '..', 'mobile', 'assets', 'tools');
  for (const name of ['logo', 'add-name-date', 'age-calculator', 'image-to-pdf', 'photo-signature-joiner']) {
    const file = path.join(brandDir, `${name}.png`);
    if (fs.existsSync(file)) await put(fs.readFileSync(file), 'png', 'brand', name);
  }

  fs.mkdirSync(path.resolve(__dirname, '..', 'data'), { recursive: true });
  fs.writeFileSync(
    path.resolve(__dirname, '..', 'data', 'cloudinary-templates.json'),
    JSON.stringify(uploaded, null, 2),
  );
  console.log(`\nDONE: ${uploaded.length} templates/assets uploaded to Cloudinary folder "${ROOT}".`);
}

main().catch((err) => { console.error(err); process.exit(1); });
