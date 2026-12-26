export type Field = {
  type: 'text' | 'date' | 'number' | 'chips' | 'upload' | 'textarea' | 'toggle';
  key: string;
  label: string;
  placeholder?: string;
  options?: string[];
  default?: string | number | boolean;
  hint?: string;
  multiple?: boolean;
  accept?: string;
  required?: boolean;
};

export type Tool = {
  id: string;
  title: string;
  screenTitle: string;
  category: string;
  tags: string[];
  preview?: string;
  color?: string;
  icon?: string;
  description?: string;
  requirement?: string;
  accent?: string;
  screen?: string;
  steps?: string[];
  fields: Field[];
  action: { label: string; endpoint: string; downloadLabel?: string; resultKind?: 'json' };
  fixedFormat?: string;
  preset?: Record<string, unknown>;
  info?: { title?: string; footer?: string };
};

export type Category = { id: string; label: string; icon: string };
export type QuickFilter = { id: string; label: string };

export type Catalog = {
  tools: Tool[];
  categories: Category[];
  quickFilters: QuickFilter[];
};

export type Extras = {
  typingLessons: Array<{ no: number; title: string; level: string; text: string }>;
  idCardTemplates: string[];
  bioDataTemplates: string[];
  bannerIcons: string[];
  resumeDesigns: Array<{ id: number; name: string; style: string; color: string }>;
};

export type Output = { name: string; url: string; bytes: number; mime: string; provider: string };
export type RunResult = {
  jobId: string;
  toolId: string;
  status: string;
  outputs: Output[];
  result: Record<string, unknown> | null;
  durationMs?: number;
};

export type PickedFile = { uri: string; name: string; type?: string };
