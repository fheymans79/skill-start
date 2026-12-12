import { expect, test } from 'claude-code/testing'

import { groupSkills } from './themes'

const themeOf = (name: string, description: string) =>
  groupSkills([{ name, description, source: 'user' }], '')[0]?.theme

test('neue Skills landen in der passenden Kategorie', () => {
  expect(themeOf('retro-planer', 'Plant Retrospektiven für Teams')).toBe('Moderation & Team')
  expect(themeOf('reise-planen', 'Plant Reisen und Ausflüge')).toBe('Recherche & Alltag')
  expect(themeOf('steuer-helfer', 'Hilft bei der Steuererklärung')).toBe('Finanzen')
  expect(themeOf('foto-auswahl', 'Sortiert Fotos nach Datum')).toBe('Bilder, Video & Grafik')
})

test('Unklares bleibt unter Weitere, feste Zuordnung geht vor', () => {
  expect(themeOf('ganz-neu', 'Noch ohne Thema')).toBe('Weitere')
  expect(themeOf('zufall', 'Macht etwas mit einem Video')).toBe('Weitere')
  expect(themeOf('frontend-design', 'Erstellt Webseiten und Code mit Claude')).toBe('Design & UX')
})
