export type IconName =
  | 'calendar'
  | 'utensils'
  | 'coffee'
  | 'gift'
  | 'ticket'
  | 'pine'
  | 'snow'
  | 'star'
  | 'sparkle'
  | 'heartFill'
  | 'moon'
  | 'sun'
  | 'check'
  | 'arrow'
  | 'arrowLeft'
  | 'pin'
  | 'user'
  | 'copy'
  | 'refresh'
  | 'alert'
  | 'memories'
  | 'play'
  | 'pause'
  | 'music'
  | 'musicOff'
  | 'grid'
  | 'download'
  | 'lock'
  | 'trash';

const ICON_PATHS: Record<IconName, string> = {
  calendar: `<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/><circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none"/>`,
  utensils: `<path d="M4 3v6.5a3 3 0 0 0 3 3h.5V21M7.5 3v6.5M11 3v6.5a3 3 0 0 1-3 3"/><path d="M18 3v18M18 3c2 1.2 2.8 3.6 2.8 6.8V13H18"/>`,
  coffee: `<path d="M17 8.5h1.2a3.5 3.5 0 1 1 0 7H17"/><path d="M3.5 8.5H17v8a4 4 0 0 1-4 4H7.5a4 4 0 0 1-4-4Z"/><path d="M6.5 3v2.5M10.5 2.5V5M14.5 3v2.5"/>`,
  gift: `<rect x="3" y="8" width="18" height="4" rx="1.2"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10.2 3 12 8 12 8s1.8-5 4.5-5a2.5 2.5 0 0 1 0 5"/>`,
  ticket: `<path d="M3 7.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V10a2 2 0 0 0 0 4v2.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V14a2 2 0 0 0 0-4Z"/><path d="M14 5.5v13" stroke-dasharray="2.5 2.5"/>`,
  pine: `<path d="M12 2.5 6.5 10h3L5 17h14l-4.5-7h3L12 2.5Z"/><path d="M12 17v4.5"/>`,
  snow: `<path d="M12 2.5v19M2.5 12h19M5.2 5.2l13.6 13.6M18.8 5.2 5.2 18.8"/><path d="M9.8 4.8 12 7l2.2-2.2M9.8 19.2 12 17l2.2 2.2"/>`,
  star: `<path d="M12 2.5 14.5 8.8 21 9.6l-4.8 4.4 1.3 6.5L12 17.2 6.5 20.5l1.3-6.5L3 9.6l6.5-.8Z" fill="currentColor" stroke="none"/>`,
  sparkle: `<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 3.5v3M17.5 5h3M5 17.5v3M3.5 19h3"/>`,
  heartFill: `<path d="M19 14c1.5-1.45 3-3.2 3-5.4A5.4 5.4 0 0 0 16.6 3.2c-1.75 0-3 .55-4.6 2.1-1.6-1.55-2.85-2.1-4.6-2.1A5.4 5.4 0 0 0 2 8.6c0 2.2 1.5 3.95 3 5.4l7 6.8Z" fill="currentColor" stroke="none"/>`,
  moon: `<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,
  check: `<path d="M5 12.5 9.8 17.2 19 7.8"/>`,
  arrow: `<path d="M5 12h14M13 6l6 6-6 6"/>`,
  arrowLeft: `<path d="M19 12H5M11 6l-6 6 6 6"/>`,
  pin: `<path d="M12 17v5"/><path d="M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16h14v-.8a2 2 0 0 0-1.1-1.7l-1.8-.9A2 2 0 0 1 15 10.8V6a1 1 0 0 1 1-1h1V3H7v2h1a1 1 0 0 1 1 1Z"/>`,
  user: `<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>`,
  copy: `<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
  refresh: `<path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2L3.5 8.5"/><path d="M3.5 3.5v5h5"/>`,
  alert: `<circle cx="12" cy="12" r="9.5"/><path d="M12 8v4.5M12 16.2h.01"/>`,
  memories: `<rect x="3" y="5" width="14" height="14" rx="3"/><path d="M7 15.5 10.5 12l2.5 2.5 2-2 2 2.5"/><circle cx="7.8" cy="9.2" r="1.1" fill="currentColor" stroke="none"/><path d="M17 8.5h1.8A2.2 2.2 0 0 1 21 10.7v7.6a2.2 2.2 0 0 1-2.2 2.2h-7.6A2.2 2.2 0 0 1 9 18.3V19"/>`,
  play: `<path d="M7.5 5.5 18.5 12l-11 6.5Z" fill="currentColor" stroke="none"/>`,
  pause: `<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>`,
  music: `<path d="M9 18V6.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>`,
  musicOff: `<path d="M9 18V9m3-3.1 7-1.4V15"/><circle cx="6.5" cy="18" r="2.5"/><path d="m3 3 18 18"/>`,
  grid: `<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.5"/>`,
  download: `<path d="M12 4v11m0 0-4-4m4 4 4-4"/><path d="M4.5 16.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2"/>`,
  lock: `<rect x="4.5" y="10.5" width="15" height="10" rx="2.8"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.4" r="1.2" fill="currentColor" stroke="none"/>`,
  trash: `<path d="M4 6.5h16M9.5 6.5V4.8a1.3 1.3 0 0 1 1.3-1.3h2.4a1.3 1.3 0 0 1 1.3 1.3v1.7"/><path d="M6.5 6.5l.8 12.2A2 2 0 0 0 9.3 20.5h5.4a2 2 0 0 0 2-1.8l.8-12.2"/>`,
};

export function icon(name: IconName, size = 18, extraClass = ''): string {
  const cls = extraClass ? `ui-icon ${extraClass}` : 'ui-icon';
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
}

export function brandGiftIcon(size = 38): string {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" class="brand-emblem">
      <rect x="8" y="19" width="32" height="22" rx="4" fill="#d43030" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="6" y="13" width="36" height="8" rx="3" fill="#fffdf9" stroke="#432824" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="21" y="13" width="6" height="28" fill="#fffdf9" stroke="#432824" stroke-width="1.8"/>
      <path d="M24 13 C18 4, 10 8, 15 13 Z" fill="#d43030" stroke="#432824" stroke-width="2" stroke-linejoin="round"/>
      <path d="M24 13 C30 4, 38 8, 33 13 Z" fill="#d43030" stroke="#432824" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="24" cy="13" r="3" fill="#f5cf74" stroke="#432824" stroke-width="1.8"/>
    </svg>
  `;
}
