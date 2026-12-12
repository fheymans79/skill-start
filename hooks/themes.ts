import type { CommandInfo } from 'claude-code'

import { guessTheme } from './guess'

export type Skill = { name: string; description: string }
export type Group = { theme: string; skills: Skill[] }

const REST = 'Weitere'

// Reihenfolge = Reihenfolge in der Übersicht. Hier stehen nur allgemein
// verfügbare Skills und Plugins. Alle anderen, auch die selbst gebauten,
// ordnet guess.ts nach Stichwörtern ein. Wer einen Skill fest zuteilen will,
// trägt seinen Namen (ohne Plugin-Präfix) unter `skills` ein; das geht vor.
const THEMES: { theme: string; skills: string[]; plugins?: string[] }[] = [
  { theme: 'Denken & Entscheiden', skills: ['brainstorming'] },
  { theme: 'Moderation & Team', skills: [] },
  { theme: 'Schreiben & Kommunikation', skills: [] },
  {
    theme: 'Obsidian & Vault',
    skills: ['defuddle', 'json-canvas'],
    plugins: ['obsidian', 'obsidian-notes'],
  },
  {
    theme: 'Recherche & Alltag',
    skills: ['deep-research', 'morning', 'google-workspace', 'task-management'],
    plugins: ['enterprise-search', 'productivity'],
  },
  {
    theme: 'Bilder, Video & Grafik',
    skills: ['dataviz', 'excalidraw-diagram-generator'],
    plugins: ['adobe-for-creativity', 'canva'],
  },
  {
    theme: 'Design & UX',
    skills: ['frontend-design', 'web-design-guidelines'],
    plugins: ['design', 'design-skills'],
  },
  { theme: 'Dokumente & Dateien', skills: ['docs', 'docx', 'pdf', 'pptx', 'xlsx'] },
  { theme: 'Produkt & Planung', skills: [], plugins: ['product-management'] },
  { theme: 'Finanzen', skills: [], plugins: ['finance'] },
  { theme: 'Webseiten & Hosting', skills: [], plugins: ['hostinger'] },
  {
    theme: 'Software & Code',
    skills: ['code-review', 'simplify', 'security-review', 'run', 'init', 'claude-api', 'claude-approvals'],
    plugins: ['superpowers'],
  },
  {
    theme: 'Claude & Skills',
    skills: [
      'skill-creator', 'find-skills', 'plugin-authoring', 'update-config',
      'keybindings-help', 'fewer-permission-prompts', 'schedule', 'loop',
      'workflow-authoring', 'writing-skills',
    ],
    plugins: ['anthropic-skills'],
  },
]

const bySkill = new Map(THEMES.flatMap(t => t.skills.map(s => [s, t.theme] as const)))
const byPlugin = new Map(THEMES.flatMap(t => (t.plugins ?? []).map(p => [p, t.theme] as const)))

const baseOf = (name: string) => name.slice(name.lastIndexOf(':') + 1)
const pluginOf = (c: CommandInfo) =>
  c.name.includes(':') ? c.name.slice(0, c.name.indexOf(':')) : c.plugin

const themeOf = (c: CommandInfo): string => {
  const base = baseOf(c.name)
  const named = bySkill.get(base)
  if (named !== undefined) return named
  if (base.startsWith('obsidian-')) return 'Obsidian & Vault'
  return byPlugin.get(pluginOf(c) ?? '') ?? guessTheme(base, c.description) ?? REST
}

/** Ordnet die Befehlsliste nach Themen; lässt reine App-Befehle und Dubletten weg. */
export const groupSkills = (commands: readonly CommandInfo[], filter: string): Group[] => {
  const kept = commands.filter(c => {
    if (c.plugin === 'skill-start' || c.source === 'mcp') return false
    // Eingebaut sind auch /compact, /model usw.: nur die eingeordneten zeigen.
    return c.source !== 'builtin' || bySkill.has(baseOf(c.name))
  })
  // Viele Skills liegen doppelt vor (`beispiel` und `beispiel:beispiel`): der
  // kurze Name gewinnt.
  const short = new Set(kept.filter(c => !c.name.includes(':')).map(c => c.name))
  const seen = new Set<string>()
  const words = filter.toLowerCase().split(/\s+/).filter(Boolean)
  const groups = new Map<string, Skill[]>()

  for (const c of kept) {
    if (seen.has(c.name) || (c.name.includes(':') && short.has(baseOf(c.name)))) continue
    seen.add(c.name)
    const theme = themeOf(c)
    const text = `${c.name} ${c.description} ${theme}`.toLowerCase()
    if (!words.every(w => text.includes(w))) continue
    groups.set(theme, [...(groups.get(theme) ?? []), { name: c.name, description: c.description }])
  }

  return [...THEMES.map(t => t.theme), REST].flatMap(theme => {
    const skills = groups.get(theme)
    if (skills === undefined) return []
    return [{ theme, skills: skills.sort((a, b) => baseOf(a.name).localeCompare(baseOf(b.name), 'de')) }]
  })
}

export const promptFor = (skill: string) => `Nutze den Skill «${skill}» für Folgendes: `

/** Öffnet in Claude Desktop einen neuen Code-Chat mit vorausgefülltem Text. */
export const linkFor = (skill: string, folder: string) =>
  `claude://code/new?q=${encodeURIComponent(promptFor(skill))}&folder=${encodeURIComponent(folder)}`
