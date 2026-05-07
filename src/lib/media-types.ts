export type MediaCategory = 'image' | 'video' | 'gif' | 'audio';

interface MediaTypeConfig {
  category: MediaCategory;
  mimeTypes: string[];
  extensions: string[];
}

// Single source of truth for all supported media formats.
// Add new formats here — no other file needs to change.
const MEDIA_TYPE_CONFIGS: MediaTypeConfig[] = [
  {
    category: 'image',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/svg+xml', 'image/tiff', 'image/heic', 'image/heif'],
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.svg', '.tiff', '.tif', '.heic', '.heif'],
  },
  {
    category: 'gif',
    mimeTypes: ['image/gif'],
    extensions: ['.gif'],
  },
  {
    category: 'video',
    mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'],
    extensions: ['.mp4', '.webm', '.mov', '.avi', '.mkv'],
  },
  {
    category: 'audio',
    mimeTypes: [
      'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm',
      'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/flac',
      'audio/x-wav', 'audio/vnd.wav', 'audio/x-ms-wma',
      'audio/opus', 'audio/amr', 'audio/3gpp',
    ],
    extensions: ['.mp3', '.wav', '.ogg', '.weba', '.m4a', '.aac', '.flac', '.wma', '.opus', '.amr', '.3gp'],
  },
];

// --- derived lookup maps (lazy built) ---

let mimeLookup: Map<string, MediaCategory> | null = null;
let extLookup: Map<string, MediaCategory> | null = null;

function ensureLookups() {
  if (mimeLookup) return;
  mimeLookup = new Map();
  extLookup = new Map();
  for (const cfg of MEDIA_TYPE_CONFIGS) {
    for (const mime of cfg.mimeTypes) mimeLookup.set(mime, cfg.category);
    for (const ext of cfg.extensions) extLookup.set(ext, cfg.category);
  }
}

export function getMediaCategory(mimeType: string, filename: string): MediaCategory | null {
  ensureLookups();
  if (mimeType && mimeLookup!.has(mimeType)) return mimeLookup!.get(mimeType)!;
  const ext = filename.toLowerCase().match(/\.[a-z0-9]+$/)?.[0];
  if (ext && extLookup!.has(ext)) return extLookup!.get(ext)!;
  return null;
}
