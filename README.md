# skill-start

Ein Mod für Claude Code, der deine eigenen Skills als Karten zeigt, sortiert nach Kategorien. Ein Klick auf eine Karte öffnet in Claude Desktop einen neuen Chat, in dem der gewählte Skill schon im Eingabefeld steht.

(A Claude Code mod that shows your installed skills as cards by category and starts a new chat from them. The interface is in German.)

## Installation

In einer Claude-Code-Sitzung im Terminal eingeben:

```
/plugin install skill-start --marketplace fheymans79/skill-start
```

Danach mit `y` bestätigen und den Geltungsbereich wählen.

In der Desktop-App: auf + neben dem Eingabefeld klicken, dann Plugins, «Add marketplace» mit `fheymans79/skill-start`, dann «Add plugin».

## Benutzung

In einem Code-Chat der Desktop-App `/skill-start` eintippen. Die Übersicht öffnet sich neben dem Chat.

- Die Liste wird live gelesen: Sie zeigt die Skills, die bei dir installiert sind. Neue erscheinen von selbst.
- Unbekannte Skills ordnet der Mod nach Stichwörtern ein, sonst landen sie unter «Weitere». Feste Zuordnungen stehen in `hooks/themes.ts`.
- Neue Chats öffnet der Mod unter Windows und macOS. Klappt das nicht, legt er den Text ins Eingabefeld des aktuellen Chats.

Der Mod sendet selbst keine Daten ins Internet.
