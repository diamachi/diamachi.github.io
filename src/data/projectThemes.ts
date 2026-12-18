import type { ProjectEntry } from '@/utils/content';

// Common icons from Lucide (https://lucide.dev), ISC License.
const ICONS = {
  wallet:
    '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />',
  keyboard:
    '<path d="M10 8h.01" /><path d="M12 12h.01" /><path d="M14 8h.01" /><path d="M16 12h.01" /><path d="M18 8h.01" /><path d="M6 8h.01" /><path d="M7 16h10" /><path d="M8 12h.01" /><rect width="20" height="16" x="2" y="4" rx="2" />',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7" /><path d="M12 6v4" />',
  tv: '<path d="m17 2-5 5-5-5" /><rect width="20" height="15" x="2" y="7" rx="2" />',
  smartphone: '<rect x="6" y="2" width="12" height="20" rx="2" ry="2" /><path d="M12 18h.01" />',
  monitor:
    '<rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" />',
  cpu: '<path d="M12 20v2" /><path d="M12 2v2" /><path d="M17 20v2" /><path d="M17 2v2" /><path d="M2 12h2" /><path d="M2 17h2" /><path d="M2 7h2" /><path d="M20 12h2" /><path d="M20 17h2" /><path d="M20 7h2" /><path d="M7 20v2" /><path d="M7 2v2" /><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="8" y="8" width="8" height="8" rx="1" />',
  layers:
    '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />',
  terminal: '<path d="M12 19h8" /><path d="m4 17 6-6-6-6" />',
  gamepad:
    '<line x1="6" x2="10" y1="11" y2="11" /><line x1="8" x2="8" y1="9" y2="13" /><line x1="15" x2="15.01" y1="12" y2="12" /><line x1="18" x2="18.01" y1="10" y2="10" /><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5" />',
  piggyBank:
    '<path d="M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z" /><path d="M16 10h.01" /><path d="M2 8v1a2 2 0 0 0 2 2h1" />',
  radio:
    '<path d="M16.247 7.761a6 6 0 0 1 0 8.478" /><path d="M19.075 4.933a10 10 0 0 1 0 14.134" /><path d="M4.925 19.067a10 10 0 0 1 0-14.134" /><path d="M7.753 16.239a6 6 0 0 1 0-8.478" /><circle cx="12" cy="12" r="2" />',
  code: '<path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" />',
  cast: '<path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" /><path d="M2 12a9 9 0 0 1 8 8" /><path d="M2 16a5 5 0 0 1 4 4" /><line x1="2" x2="2.01" y1="20" y2="20" />',
} as const;

export type ProjectIconName = keyof typeof ICONS;

export interface ProjectTheme {
  accent: string;
  icon: ProjectIconName;
  iconMarkup: string;
}

// Palette from the pixel-art astronaut desk (amber visor, rose window, violet
// screens) — BruFin keeps its own mint brand color.
const PROJECT_THEMES: Record<string, { accent: string; icon: ProjectIconName }> = {
  brufin: { accent: '#5EEAD4', icon: 'wallet' },
  'aula-studio': { accent: '#F5A94B', icon: 'keyboard' },
  'open-rapoo': { accent: '#F26D84', icon: 'mouse' },
  'ired-remote': { accent: '#A78BFA', icon: 'tv' },
};

const FALLBACK_THEME = { accent: '#F5A94B', icon: 'box' as const };

function themeFromTags(tags: string[]): { accent: string; icon: ProjectIconName } {
  const normalized = tags.map((tag) => tag.toLowerCase());
  const has = (pattern: RegExp) => normalized.some((tag) => pattern.test(tag));

  if (has(/android|ios|kotlin|mobile|compose/)) return { accent: '#A78BFA', icon: 'smartphone' };
  if (has(/rust|tauri|desktop/)) return { accent: '#F5A94B', icon: 'monitor' };
  if (has(/hardware|hid|iot|usb/)) return { accent: '#F26D84', icon: 'cpu' };
  if (has(/web|typescript|react|astro|local-first/)) return { accent: '#B79CED', icon: 'layers' };
  if (has(/cli|tool/)) return { accent: '#F26D84', icon: 'terminal' };
  if (has(/game/)) return { accent: '#F26D84', icon: 'gamepad' };
  return FALLBACK_THEME;
}

/**
 * Pick the fallback cover accent + Lucide icon for a project.
 * Add an entry in PROJECT_THEMES to customise a project; drop an image at
 * `src/assets/projects/<slug>.<ext>` to override the cover entirely.
 */
export function getProjectTheme(project: ProjectEntry): ProjectTheme {
  const theme = PROJECT_THEMES[project.id] ?? themeFromTags(project.data.tags);
  return { ...theme, iconMarkup: ICONS[theme.icon] };
}
