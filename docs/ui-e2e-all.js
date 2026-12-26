const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.UI_BASE_URL || 'http://localhost:8081';
const IMG = path.resolve(__dirname, '..', 'mobile', 'assets', 'tools', 'add-name-date.png');
const PDF = path.resolve(__dirname, 'sample.pdf');
const OUT = __dirname;

const cases = [
  { card: 'Add Name & Date', action: 'Generate Image', upload: 'Choose file', file: IMG, fields: [['Enter your name', 'TEST USER'], ['dd-mm-yyyy', '12-11-2023']], expect: 'Your file is ready' },
  { card: 'Photo Signature Joiner', action: 'Join Photo & Signature', upload: 'Tap to select an image', files: [IMG, IMG], repeatFirst: true, expect: 'Your file is ready' },
  { card: 'Image to PDF', action: 'Convert to PDF', upload: 'No images selected', file: IMG, expect: 'Your file is ready' },
  { card: 'Age Calculator', action: 'Calculate Age', fields: [['YYYY-MM-DD', '2000-12-10'], ['YYYY-MM-DD', '2026-12-12']], expect: 'Result' },
  { card: 'PDF Editor', action: 'Save Edited PDF', button: 'Select PDF File', file: PDF, expect: 'Your file is ready' },
  { card: 'Passport Size Photo', action: 'Make Photo Sheet', upload: 'PNG, JPG, JPEG up to 10MB', file: IMG, expect: 'Your file is ready' },
  { card: 'Image to 20KB', action: 'Resize Image', upload: 'Choose file', file: IMG, expect: 'Your file is ready' },
  { card: 'PDF to JPG', action: 'Convert to Image', upload: 'Choose file', file: PDF, expect: 'Your file is ready' },
  { card: 'Compress PDF Size', action: 'Compress PDF', upload: 'Choose file', file: PDF, expect: 'Your file is ready' },
  { card: 'Image Resizer', action: 'Resize Image', upload: 'Choose file', file: IMG, fields: [['e.g. 300', '300'], ['e.g. 200', '200']], expect: 'Your file is ready' },
  { card: 'Change Image Format', action: 'Convert Image', upload: 'Choose file', file: IMG, expect: 'Your file is ready' },
  { card: 'Signature Resizer', action: 'Resize Signature', upload: 'Choose file', file: IMG, expect: 'Your file is ready' },
  { card: 'Remove Background', action: 'Remove Background', upload: 'Tap to select an image', file: IMG, expect: 'Your file is ready' },
  { card: 'MB to KB', action: 'Resize Image', upload: 'Choose file', file: IMG, fields: [['e.g. 300', '300'], ['e.g. 200', '200']], expect: 'Your file is ready' },
  { card: 'JPG Converter', action: 'Convert to JPG', upload: 'Drag & drop an image here, or click to select', uploadNth: 1, file: IMG, expect: 'Your file is ready' },
  { card: 'Poster Editor', action: 'Save Poster', expect: 'Poster ready' },
  { card: 'Resume Maker', action: 'Generate PDF Resume', expect: 'Your file is ready' },
  { card: 'Typing Practice Test', action: 'Check Result', lesson: 'Home Row Practice', typing: 'asdfghjkl', expect: 'Result' },
  { card: 'Marriage Bio Data', action: 'Generate Bio Data PDF', expect: 'Your file is ready' },
  { card: 'Online ID Card Maker', action: 'Download ID Card', expect: 'Your file is ready' },
  { card: 'NSDL PAN Signature Resize', action: 'Resize Signature', upload: 'JPEG Only (Black Ink Required)', file: IMG, expect: 'Your file is ready' },
  { card: 'NSDL PAN Photo Resizer', action: 'Resize Photo', upload: 'JPG/JPEG Only', file: IMG, expect: 'Your file is ready' },
  { card: 'RRB Signature Resizer', action: 'Resize Signature', upload: 'JPG, JPEG Only', file: IMG, expect: 'Your file is ready' },
  { card: 'RRB Photo Resizer', action: 'Resize Photo', upload: 'JPG, JPEG Only', file: IMG, expect: 'Your file is ready' },
  { card: 'UPSC Photo Resizer', action: 'Resize Photo', upload: 'JPG, JPEG Only (White Background)', file: IMG, expect: 'Your file is ready' },
  { card: 'SSC Signature Resizer', action: 'Resize Signature', upload: 'JPG, PNG, JPEG Only', file: IMG, expect: 'Your file is ready' },
];

async function runCase(page, c) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  await page.getByText(c.card, { exact: true }).first().click();
  if (c.lesson) await page.getByText(c.lesson, { exact: true }).first().click();
  await page.getByText(c.action, { exact: true }).last().waitFor({ timeout: 15000 });

  if (c.button) {
    const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 15000 }), page.getByText(c.button, { exact: true }).first().click()]);
    await fc.setFiles(c.file);
  } else if (c.upload) {
    const files = c.files || [c.file];
    for (let i = 0; i < files.length; i++) {
      const target = c.repeatFirst || c.uploadNth === undefined
        ? page.getByText(c.upload, { exact: false }).first()
        : page.getByText(c.upload, { exact: false }).nth(c.uploadNth);
      const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 15000 }), target.click()]);
      await fc.setFiles(files[i]);
      await page.waitForTimeout(200);
    }
  }
  const seen = {};
  for (const [placeholder, value] of c.fields || []) {
    const idx = seen[placeholder] || 0;
    await page.getByPlaceholder(placeholder).nth(idx).fill(value);
    seen[placeholder] = idx + 1;
  }
  if (c.typing) await page.getByPlaceholder('Start typing the text above...').fill(c.typing);

  await page.getByText(c.action, { exact: true }).last().click();
  await page.getByText(c.expect, { exact: true }).first().waitFor({ timeout: 30000 });
}

(async () => {
  const systemChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const executablePath = process.env.CHROME_PATH || (fs.existsSync(systemChrome) ? systemChrome : undefined);
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width: 430, height: 920 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  const failed = [];
  for (const c of cases) {
    try {
      await runCase(page, c);
      console.log('PASS  ' + c.card);
    } catch (e) {
      failed.push(c.card + ' :: ' + e.message.split('\n')[0]);
      console.log('FAIL  ' + c.card + ' :: ' + e.message.split('\n')[0]);
      await page.screenshot({ path: OUT + '\\fail-' + c.card.replace(/[^a-z0-9]/gi, '-') + '.png' }).catch(() => {});
    }
  }
  console.log('\nTOTAL: ' + cases.length + '  PASSED: ' + (cases.length - failed.length) + '  FAILED: ' + failed.length);
  console.log('PAGE ERRORS: ' + (errors.length ? errors.slice(0, 8).join(' | ') : 'none'));
  if (failed.length) console.log('FAILED TOOLS:\n' + failed.join('\n'));
  await browser.close();
  if (failed.length || errors.length) process.exit(1);
})().catch((e) => { console.error('RUNNER ERROR: ' + e.message); process.exit(1); });
