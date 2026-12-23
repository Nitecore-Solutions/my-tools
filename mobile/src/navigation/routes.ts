import type { Tool } from '../types';

export const SPECIAL_ROUTES: Record<string, string> = {
  'pdf-editor': 'PdfEditor',
  'passport-size-photo': 'Passport',
  'resume-maker': 'Resume',
  'typing-test': 'Typing',
  'marriage-bio-data': 'Biodata',
  'online-id-card-maker': 'IdCard',
  'poster-editor': 'Poster',
};

export const routeForTool = (tool: Tool) => SPECIAL_ROUTES[tool.id] || 'Tool';
