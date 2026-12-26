'use strict';

// Regenerates the mobile app's bundled offline fallback catalog from backend/src/catalog.js.
// Run from project root: npm run sync:catalog

const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../src/catalog');

const target = path.resolve(__dirname, '..', '..', 'mobile', 'src', 'data', 'catalog.ts');
const payload = {
  tools: catalog.tools,
  categories: catalog.categories,
  quickFilters: catalog.quickFilters,
  typingLessons: catalog.typingLessons,
  idCardTemplates: catalog.idCardTemplates,
  bioDataTemplates: catalog.bioDataTemplates,
  bannerIcons: catalog.bannerIcons,
  resumeDesigns: catalog.resumeDesigns,
};

const content = `// Auto-generated from backend/src/catalog.js by npm run sync-catalog — do not edit by hand.\nexport const FALLBACK_CATALOG = ${JSON.stringify(payload, null, 2)} as const;\n`;
fs.writeFileSync(target, content, 'utf8');
console.log(`Synced ${payload.tools.length} tools to ${target}`);
