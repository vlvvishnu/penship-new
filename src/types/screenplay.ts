export type ElementType = 
  | 'scene-heading'
  | 'action'
  | 'character'
  | 'dialogue'
  | 'parenthetical'
  | 'transition'
  | 'shot'
  | 'quote'
  | 'description';

export interface ScriptElement {
  id: string;
  type: ElementType;
  content: string;
  metadata?: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    centered?: boolean;
  };
}

export interface TitlePageData {
  title?: string;
  subtitle?: string;
  credit?: string;
  author?: string;
  source?: string;
  notes?: string;
  draftDate?: string;
  contact?: string;
  copyright?: string;
}

export interface ScriptVersion {
  id: string;
  timestamp: string;
  content: ScriptElement[];
  title_page?: TitlePageData;
  word_count: number;
  page_count: number;
  note?: string;
}

export interface Script {
  id: string;
  user_id: string;
  title: string;
  content: ScriptElement[];
  title_page?: TitlePageData;
  versions?: ScriptVersion[];
  word_count: number;
  page_count: number;
  created_at: string;
  updated_at: string;
  last_synced_at?: string;
  type: 'script' | 'super_doc';
  share_id?: string;
  sharing_public?: boolean;
  sharing_edit?: boolean;
  copyright_status?: string;
  copyright_timestamp?: string;
  copyright_proof_hash?: string;
}

export const ELEMENT_TYPE_LABELS: Record<ElementType, string> = {
  'scene-heading': 'Scene Heading',
  'action': 'Action',
  'character': 'Character',
  'dialogue': 'Dialogue',
  'parenthetical': 'Parenthetical',
  'transition': 'Transition',
  'shot': 'Shot',
  'quote': 'Quote',
  'description': 'Description',
};

export const FONT_OPTIONS = [
  { label: 'Courier Prime', value: 'Courier Prime' },
  { label: 'Courier New', value: 'Courier New' },
  { label: 'IBM Plex Sans', value: 'IBM Plex Sans' },
  { label: 'JetBrains Mono', value: 'JetBrains Mono' },
  { label: 'Noto Sans Tamil', value: 'Noto Sans Tamil' },
  { label: 'Noto Sans Telugu', value: 'Noto Sans Telugu' },
  { label: 'Noto Sans Devanagari', value: 'Noto Sans Devanagari' },
];