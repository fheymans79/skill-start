import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'skill-start',
  component: 'Pane',
  requestId: 'skill-start',
  props: {
    title: 'Meine Skills',
    isFocused: false,
    bodyColumns: 50,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

const COMMANDS = [
  { name: 'entscheidungs-check', description: 'Entscheiden mit Checkliste', source: 'user' },
  { name: 'entscheidungs-check:entscheidungs-check', description: 'Dublette', source: 'plugin', plugin: 'entscheidungs-check' },
  { name: 'mail-helfer', description: 'Mails als Entwurf', source: 'user' },
  { name: 'design:ux-copy', description: 'Texte', source: 'plugin', plugin: 'design' },
  { name: 'ganz-neu', description: 'Noch ohne Thema', source: 'user' },
  { name: 'compact', description: 'App-Befehl', source: 'builtin' },
] as const

test('Startseite zeigt Kategorien, eine Kategorie ihre Skills', async ($, on) => {
  on('command.list', () => ({ value: [...COMMANDS] }))

  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ key: 'theme:Denken & Entscheiden' })).toBeDefined()
    expect(await ui.find({ key: 'theme:Design & UX' })).toBeDefined()
    expect(await ui.find({ key: 'theme:Weitere' })).toBeDefined()
    expect(await ui.find({ key: 'skill:entscheidungs-check' })).toBeUndefined()
    expect(await ui.find({ type: 'Text', text: /^4 Skills in 4 Kategorien/ })).toBeDefined()

    await ui.press({ key: 'theme:Denken & Entscheiden' })
    expect(await ui.find({ key: 'skill:entscheidungs-check' })).toBeDefined()
    expect(await ui.find({ key: 'skill:entscheidungs-check:entscheidungs-check' })).toBeUndefined()
    expect(await ui.find({ key: 'skill:mail-helfer' })).toBeUndefined()

    await ui.press({ key: 'back' })
    expect(await ui.find({ key: 'theme:Design & UX' })).toBeDefined()
    await ui.unmount()
  }
})

test('die Suche geht über alle Kategorien', async ($, on) => {
  on('command.list', () => ({ value: [...COMMANDS] }))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })

  await ui.input({ key: 'filter', text: 'ux' })
  expect(await ui.find({ key: 'skill:design:ux-copy' })).toBeDefined()
  expect(await ui.find({ key: 'skill:entscheidungs-check' })).toBeUndefined()
  await ui.input({ key: 'filter', text: 'gibtesnicht' })
  expect(await ui.find({ type: 'Text', text: /Kein Skill passt/ })).toBeDefined()
  await ui.unmount()
})

test('Klick öffnet den Link für einen neuen Chat', async ($, on) => {
  const runs: (readonly string[])[] = []
  on('command.list', () => ({ value: [...COMMANDS] }))
  on('session.root', () => ({ value: 'C:\\Projekte\\Demo' }))
  on('session.info', () => ({ value: { platform: 'windows' } }) as never)
  on('process.run', (_, e) => {
    runs.push(e.argv)
    return { value: { exitCode: 0, stdout: '', stderr: '' } } as never
  })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'theme:Denken & Entscheiden' })
  await ui.press({ key: 'skill:entscheidungs-check' })

  const url = new URL(runs[0]?.[2] ?? '')
  expect(url.protocol).toBe('claude:')
  expect(url.searchParams.get('folder')).toBe('C:\\Projekte\\Demo')
  expect(url.searchParams.get('q')).toBe('Nutze den Skill «entscheidungs-check» für Folgendes: ')
  await ui.unmount()
})

test('meldet ehrlich, ob die Übersicht sichtbar ist', async ($, on) => {
  let isPlaced = false
  on('ui.open', () => ({
    value: isPlaced ? { isPlaced: true } : { isPlaced: false, reason: 'no-surface' },
  }))
  on('session.surfaces', () => ({ value: ['mobile'] }))

  const hidden = await $.command.run(RUN)
  expect(hidden.text).toMatch(/nicht angezeigt.*no-surface.*mobile/)
  isPlaced = true
  const shown = await $.command.run(RUN)
  expect(shown.text).toBe('Skill-Übersicht geöffnet.')
})

const RUN = {
  command: 'skill-start',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const
