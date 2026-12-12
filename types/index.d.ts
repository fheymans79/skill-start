export type ThemeName = string

declare module 'claude-code' {
  interface PluginState {
    'skill-start': {
      /** Suchtext im Filterfeld. */
      filter: Shaped<string>
      /** Geöffnete Kategorie; leer = Startseite mit allen Kategorien. */
      category: Shaped<ThemeName>
    }
  }
}
