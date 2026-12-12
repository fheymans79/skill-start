// Symbol und Akzentfarbe je Kategorie. Die Farben sind mittelhell gewählt,
// damit sie auf hellem und dunklem Hintergrund lesbar sind.
const LOOK: Record<string, { color: string; path: string }> = {
  'Denken & Entscheiden': {
    color: '#d08a1d',
    path: 'M9 18h6M10 22h4M15.1 14c.2-1 .7-1.7 1.4-2.5A4.6 4.6 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.2 1.5 1.4 2.5',
  },
  'Moderation & Team': {
    color: '#3d8fd1',
    path: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  },
  'Schreiben & Kommunikation': {
    color: '#d4623f',
    path: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  },
  'Obsidian & Vault': {
    color: '#8b6be0',
    path: 'M6 3h12l4 6-10 13L2 9zM2 9h20M11 3 8 9l4 13 4-13-3-6',
  },
  'Recherche & Alltag': {
    color: '#2a9d8f',
    path: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3',
  },
  'Bilder, Video & Grafik': {
    color: '#cf5590',
    path: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4M21 15l-3.1-3.1a2 2 0 0 0-2.8 0L6 21',
  },
  'Design & UX': {
    color: '#b05fcf',
    path: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M3 9h18M9 21V9',
  },
  'Dokumente & Dateien': {
    color: '#5478d6',
    path: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8',
  },
  'Produkt & Planung': {
    color: '#d1495b',
    path: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  },
  Finanzen: { color: '#3f9b57', path: 'M3 3v16a2 2 0 0 0 2 2h16M8 17v-4M13 17V8M18 17V5' },
  'Webseiten & Hosting': {
    color: '#2795b0',
    path: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  },
  'Software & Code': { color: '#6c7f93', path: 'M16 18l6-6-6-6M8 6l-6 6 6 6' },
  'Claude & Skills': {
    color: '#d97757',
    path: 'M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3z',
  },
}

const REST = { color: '#8a8a8a', path: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z' }

const lookOf = (theme: string) => LOOK[theme] ?? REST

export const colorOf = (theme: string) => lookOf(theme).color

/** Symbol auf einer abgerundeten, zart getönten Fläche. */
export const badgeOf = (theme: string) => {
  const { color, path } = lookOf(theme)

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">` +
    `<rect width="36" height="36" rx="9" fill="${color}" fill-opacity="0.16"/>` +
    `<path transform="translate(8 8) scale(0.8333)" d="${path}" fill="none" stroke="${color}" ` +
    `stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  )
}

// Titel, die sich nicht aus dem Skill-Namen ableiten lassen.
const TITLES: Record<string, string> = {
  docx: 'Word (docx)',
  xlsx: 'Excel (xlsx)',
  pptx: 'PowerPoint (pptx)',
  pdf: 'PDF',
  'claude-api': 'Claude API',
}

/** `design:ux-copy` wird zu Titel «Ux copy» mit Herkunft «design». */
export const nameOf = (skill: string): { title: string; origin?: string } => {
  const at = skill.lastIndexOf(':')
  const base = skill.slice(at + 1)
  const plain = base.replaceAll('-', ' ')
  const title = TITLES[base] ?? plain.charAt(0).toUpperCase() + plain.slice(1)
  const origin = at === -1 ? undefined : skill.slice(0, at)

  return origin === undefined || origin === base ? { title } : { title, origin }
}
