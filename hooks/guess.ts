// Ordnet Skills ein, die in themes.ts noch niemand zugeteilt hat: nach
// Wortanfängen in Name und Beschreibung.
const HINTS: Record<string, string[]> = {
  'Denken & Entscheiden': ['entscheid', 'denk', 'perspektiv', 'annahme', 'argument', 'hinterfrag', 'decision', 'thinking', 'brainstorm'],
  'Moderation & Team': ['retro', 'workshop', 'moderation', 'moderier', 'teambesprech', 'meeting', 'scrum', 'facilitat'],
  'Schreiben & Kommunikation': ['mail', 'brief', 'text', 'schreib', 'redigier', 'inserat', 'formulier', 'writing', 'copywriting', 'tonalität'],
  'Obsidian & Vault': ['obsidian', 'vault', 'notiz', 'wikilink', 'markdown', 'rezept'],
  'Recherche & Alltag': ['recherch', 'research', 'such', 'search', 'reise', 'einkauf', 'kalender', 'calendar', 'alltag', 'haushalt'],
  'Bilder, Video & Grafik': ['bild', 'image', 'foto', 'photo', 'video', 'audio', 'grafik', 'diagram', 'illustration', 'chart'],
  'Design & UX': ['design', 'ux', 'ui', 'layout', 'mockup', 'barrierefrei', 'accessibility', 'prototyp'],
  'Dokumente & Dateien': ['pdf', 'word', 'excel', 'powerpoint', 'docx', 'xlsx', 'pptx', 'dokument', 'document', 'spreadsheet', 'präsentation'],
  'Produkt & Planung': ['roadmap', 'produkt', 'product', 'stakeholder', 'sprint', 'backlog', 'projektplan'],
  Finanzen: ['finanz', 'financ', 'budget', 'steuer', 'rechnung', 'buchhalt', 'invoice', 'accounting'],
  'Webseiten & Hosting': ['webseite', 'website', 'hosting', 'domain', 'wordpress', 'deploy', 'server'],
  'Software & Code': ['code', 'debug', 'git', 'api', 'refactor', 'programmier', 'software', 'repository', 'typescript', 'python'],
  'Claude & Skills': ['claude', 'skill', 'plugin', 'mcp', 'prompt', 'hook'],
}

const wordsOf = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)

// Kurze Kürzel wie «ui» oder «api» müssen ganz stimmen, sonst zählt der Wortanfang.
const hits = (words: string[], hint: string) =>
  words.some(w => (hint.length <= 3 ? w === hint : w.startsWith(hint)))

/** Die am besten passende Kategorie, oder undefined, wenn zu wenig darauf deutet. */
export const guessTheme = (name: string, description: string): string | undefined => {
  const inName = wordsOf(name)
  const inText = wordsOf(description)
  let best: { theme: string; score: number } | undefined

  for (const [theme, hints] of Object.entries(HINTS)) {
    const score = hints.reduce(
      (sum, hint) => sum + (hits(inName, hint) ? 3 : 0) + (hits(inText, hint) ? 1 : 0),
      0,
    )
    // Ein einzelnes zufälliges Wort in der Beschreibung genügt nicht.
    if (score >= 2 && score > (best?.score ?? 0)) best = { theme, score }
  }

  return best?.theme
}
