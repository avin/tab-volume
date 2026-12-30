---
name: tab-volume-components
description: Structure and style Preact components and hooks for the Tab Volume Chrome extension popup.
---

# Popup components

- Keep `src/popup/main.tsx` as the entry point. Place feature components under `src/popup/Popup` by owner. Move controls to `src/popup/common` when independent sections use them, as with `Range` and `Toggle`.
- Use named component exports, a local `Props` interface, and direct file imports. Use relative paths for nearby components and `@/` for imports elsewhere in `src`.
- Keep `Name.module.css` beside `Name.tsx` and import it as `styles`. Keep theme tokens and element resets in `src/popup/global.css`. Pass a class or a variant when an owner needs to adjust a shared control.
- Keep state at the nearest owner. Capture state belongs in `useTabSession`, profile persistence in `useSiteProfile`, and the selected effect tab in `Effects`. Reuse the shared profile types and defaults in `src/profile.ts`.
- Preserve native keyboard interaction, visible focus, and accessible names for the custom-styled controls. Keep the 440 px popup width and verify it through the Chrome toolbar. A viewport-width cap can make Chrome size the popup against its initial narrow viewport.
