import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { badgeOf, colorOf, nameOf } from './look'
import { groupSkills, linkFor, promptFor } from './themes'

const PANE = 'skill-start'
const TITLE = 'Meine Skills'
const GAP = 1

const filterText = atom({ plugin: 'skill-start', key: 'filter' } as const, '', { shape: 'filter-1' })
const category = atom({ plugin: 'skill-start', key: 'category' } as const, '', {
  shape: 'category-1',
})

const countOf = (n: number) => (n === 1 ? '1 Skill' : `${n} Skills`)

/** So viele Karten nebeneinander, wie lesbar Platz haben. */
const gridOf = (columns: number) => {
  const perRow = Math.max(1, Math.min(4, Math.floor((columns + GAP) / (30 + GAP))))

  return Math.max(16, Math.floor((columns - GAP * (perRow - 1)) / perRow))
}

const goTo = async ($: EngineInterface, theme: string) => {
  await update($, filterText, () => '')
  await update($, category, () => theme)
  await $.ui.scroll({ to: 'start', in: PANE }).catch(() => undefined)
}

const startChat = async ($: EngineInterface, skill: string) => {
  try {
    const url = linkFor(skill, await $.session.root())
    const { platform } = await $.session.info()
    const opener =
      platform === 'windows' ? ['rundll32.exe', 'url.dll,FileProtocolHandler', url] : ['open', url]
    const { exitCode } = await $.process.run(opener)
    if (exitCode !== 0) throw new Error(`Exit ${exitCode}`)
  } catch {
    // Ersatzweg: den Text wenigstens in diesem Chat bereitlegen, ohne einen
    // schon getippten Entwurf zu überschreiben.
    const { isFilled } = await $.prompt.fill({ text: promptFor(skill), mode: 'append' })
    $.ui.toast(
      isFilled
        ? 'Neuer Chat liess sich nicht öffnen. Der Text steht jetzt hier im Eingabefeld.'
        : `Neuer Chat liess sich nicht öffnen. Tippe in einem neuen Chat: /${skill}`,
    )
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'skill-start',
      description: 'Skill-Übersicht nach Themen öffnen und damit einen neuen Chat starten',
    })

    return next(e)
  })

  on('command.run', { command: 'skill-start' }, async $ => {
    const opened = await $.ui.open({ id: PANE, title: TITLE })
    if (opened.isPlaced) return { text: 'Skill-Übersicht geöffnet.' }

    const surfaces = (await $.session.surfaces()).join(', ') || 'keine'

    return {
      text: `Die Übersicht kann hier nicht angezeigt werden. Grund: ${opened.reason} (verbundene Ansichten: ${surfaces})`,
    }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Box, Text, Button, Input } = ui
    const filter = await read($, filterText)
    const chosen = await read($, category)
    const groups = groupSkills(await $.command.list(), filter)
    const isSearching = filter.trim() !== ''
    const count = groups.reduce((sum, g) => sum + g.skills.length, 0)
    const width = gridOf(e.props.bodyColumns)
    const current = isSearching ? undefined : groups.find(g => g.theme === chosen)

    // Das Terminal kennt kein Svg: dort stehen die Karten ohne Symbol.
    const badge = (theme: string) =>
      'Svg' in ui ? <ui.Svg source={badgeOf(theme)} alt="" width={36} height={36} /> : null

    const categoryCard = ({ theme, skills }: (typeof groups)[number]) => (
      <Button key={`theme:${theme}`} label={theme} plain onPress={() => goTo($, theme)}>
        <Box
          key={`box:${theme}`}
          flexDirection="column"
          gap="xs"
          width={width}
          minHeight={8}
          paddingX="md"
          paddingY="sm"
          borderStyle="round"
          borderColor="subtle"
          hover={{ borderColor: colorOf(theme) }}
        >
          {badge(theme)}
          <Text weight="semibold">{theme}</Text>
          <Text size="footnote" color={colorOf(theme)}>
            {countOf(skills.length)}
          </Text>
          <Text size="footnote" dimColor maxLines={2}>
            {skills
              .slice(0, 4)
              .map(s => nameOf(s.name).title)
              .join(' · ')}
          </Text>
        </Box>
      </Button>
    )

    const skillCard = (theme: string, skill: (typeof groups)[number]['skills'][number]) => {
      const { title, origin } = nameOf(skill.name)

      return (
        <Button
          key={`skill:${skill.name}`}
          label={title}
          plain
          onPress={() => startChat($, skill.name)}
        >
          <Box
            key={`box:${skill.name}`}
            flexDirection="column"
            gap="xs"
            width={width}
            minHeight={6}
            paddingX="md"
            paddingY="sm"
            borderStyle="round"
            borderColor="subtle"
            hover={{ borderColor: colorOf(theme) }}
          >
            <Text weight="semibold" maxLines={1}>
              {title}
            </Text>
            {origin !== undefined && (
              <Text size="caption" color={colorOf(theme)} maxLines={1}>
                {origin}
              </Text>
            )}
            <Text size="footnote" dimColor maxLines={3}>
              {skill.description}
            </Text>
          </Box>
        </Button>
      )
    }

    const section = ({ theme, skills }: (typeof groups)[number]) => (
      <Box flexDirection="column" gap="sm">
        <Box flexDirection="row" alignItems="center" gap="sm">
          {badge(theme)}
          <Box flexDirection="column">
            <Text size="heading" weight="semibold">
              {theme}
            </Text>
            <Text size="footnote" dimColor>
              {countOf(skills.length)}
            </Text>
          </Box>
        </Box>
        <Box flexDirection="row" flexWrap="wrap" gap={GAP}>
          {skills.map(skill => skillCard(theme, skill))}
        </Box>
      </Box>
    )

    return (
      <Box flexDirection="column" gap="md">
        <Input
          key="filter"
          placeholder={'Skill suchen, z. B. Mail, Retro, PDF'}
          value={filter}
          submitLabel="suchen"
          onInput={value => void update($, filterText, () => value)}
          onSubmit={value => void update($, filterText, () => value)}
        />
        {(isSearching || current !== undefined) && (
          <Box flexDirection="row">
            <Button key="back" label="← Alle Kategorien" onPress={() => goTo($, '')} />
          </Box>
        )}
        {isSearching && count === 0 && <Text dimColor>Kein Skill passt zu dieser Suche.</Text>}
        {isSearching && groups.map(section)}
        {current !== undefined && section(current)}
        {!isSearching && current === undefined && (
          <Box flexDirection="row" flexWrap="wrap" gap={GAP}>
            {groups.map(categoryCard)}
          </Box>
        )}
        <Text size="footnote" dimColor>
          {current === undefined && !isSearching
            ? `${countOf(count)} in ${groups.length} Kategorien`
            : 'Ein Klick auf eine Karte öffnet einen neuen Chat mit diesem Skill.'}
        </Text>
      </Box>
    )
  })
}
