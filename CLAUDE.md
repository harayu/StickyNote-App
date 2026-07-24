# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

The app was built from the Vite + React + TypeScript scaffold at `04_sticky_note/`, following TASK.md's fixed 9-step process — **all 9 steps are complete**. Data layer (`types.ts`, `lib/storage.ts`, `lib/colors.ts`, `hooks/useStickyNotes.ts`) and UI components (`Toolbar`, `StickyBoard`, `StickyNoteItem`, `ColorPicker`, `App.tsx`) were both built test-first; 26 Vitest tests pass, oxlint is clean (one pre-existing warning in shadcn-generated `components/ui/button.tsx`, not our code), `tsc -b` and `vite build` succeed, and the app was manually verified in-browser (add/edit/drag/recolor/delete/reload-persistence all confirmed working). `README.md` documents the finished app. See `/Users/harayu/.claude/plans/fuzzy-crafting-puppy.md` for the original approved design.

**Non-obvious fix applied during development**: the drag handle originally covered the entire note header + textarea (both marked `data-no-drag`), leaving almost no surface to grab — this passed all unit tests (jsdom doesn't do real hit-testing) but was unusable in the actual browser. Fixed by making the header a drag handle (only the color-swatch trigger and delete button are `data-no-drag`, not the whole header div) with `cursor-grab` styling. If touching `StickyNoteItem.tsx` or `ColorPicker.tsx` again, preserve this — don't blanket-mark whole containers `data-no-drag`, only mark the specific interactive controls.

**Second non-obvious fix**: color selection was broken in the real browser (but passed all Vitest tests) because `StickyNoteItem`'s `handlePointerDown` treated pointerdown events from the color-swatch buttons inside `PopoverContent` as drag-starts. Radix's `PopoverContent` renders via a DOM portal (appended near `document.body`), so those buttons are not real DOM descendants of the note `<div>` — but React's synthetic event system still bubbles the pointerdown to the note's handler via the *fiber* tree. The handler then called `event.currentTarget.setPointerCapture(...)` on the note div, which in real browsers redirects the subsequent mouseup/click to the capturing element instead of the swatch button, so `onClick` on the swatch never fired. `event.target.closest('[data-no-drag]')` didn't catch this because `closest` walks the real DOM, and the portal content isn't in the note div's real DOM subtree at all. Fixed by adding an `event.currentTarget.contains(event.target)` guard before the drag-start logic in `handlePointerDown` — this generically excludes any portaled content (Popover, and any future Dialog/DropdownMenu/etc.), not just elements manually tagged `data-no-drag`. Regression test: `StickyNoteItem.test.tsx` → "Popover はポータル経由で描画されるため...". Note the jsdom `setPointerCapture` stub in `setupTests.ts` is a no-op, so no test can directly simulate the real-browser capture-redirect bug itself — always manually verify Popover-triggered actions in a real browser after touching this file, unit tests alone won't catch this class of bug.

**Third non-obvious fix (Material Design restyle)**: the UI was restyled to Google Material Design 3 (Roboto→**Noto Sans JP Variable** since the app is all-Japanese text and Roboto has no CJK glyphs; M3 baseline purple color tokens in `src/index.css` `:root`; `.md-elevation-0..4` shadow classes; a `.md-ripple`/`useMaterialRipple` ripple effect; a `Fab.tsx` floating action button replacing the old toolbar "add" button). While doing this, the FAB rendered at the wrong position (`position: relative` instead of `fixed`) because the custom `.md-ripple { position: relative; }` class was defined as **unlayered plain CSS**, and unlayered CSS always wins over `@layer`-wrapped rules (like Tailwind's `.fixed` utility) regardless of source order — moving it into `@layer utilities` alone wasn't enough either, since it then tied with `.fixed` on specificity and source order (Tailwind's own utilities are emitted first, my rule second, so mine still won). The real fix: put custom classes that must yield to Tailwind utilities in **`@layer components`**, not `@layer utilities` — Tailwind's layer order is `theme, base, components, utilities`, so utilities always beat components regardless of source order or specificity ties. If adding more custom CSS classes here that combine with Tailwind utility classes on the same element, use `@layer components` for that reason.

**Fourth non-obvious fix**: dragging inside a note's `Textarea` (by clicking on the text and moving the mouse, without first clicking the header drag handle) triggered the browser's native "drag the selected text" behavior, which shows the OS/browser "no-drop" cursor icon stuck on screen wherever the drag ends (since there's no valid native drop target). This looked like a stray cursor graphic bug ("マウスポインターが表示されている"). It's unrelated to the custom Pointer Events drag system — `Textarea` is `data-no-drag`, so the custom drag logic correctly never starts, but that doesn't stop the *browser's own* native text-drag from kicking in when you click-drag over text in an editable field. Fixed with `onDragStart={(event) => event.preventDefault()}` on the `Textarea` in `StickyNoteItem.tsx`. If other text-containing/editable elements are added later, apply the same guard if they exhibit this.

**`TASK.md` has changed content between sessions before** (it previously described a Pomodoro timer app; it now describes a sticky-note app matching the folder name). Always re-read `TASK.md` fresh at the start of a session rather than trusting this file's summary of it, in case it has changed again.

## Critical environment gotcha: this project lives inside a Dropbox-synced folder

`node_modules` **must not be a real directory inside this Dropbox tree** — it will silently break Vitest. Root cause: on this machine, Dropbox manages files via macOS's File Provider (on-demand download) extension. Vite/tsc do single-file-at-a-time access and tolerate this fine, but Vitest's worker-thread startup does a burst of near-simultaneous `require()` calls across thousands of `node_modules` files; that burst either hangs for exactly 60s (Vitest's hardcoded `START_TIMEOUT`, not configurable) or throws `Unknown system error -70` on `read`. `npm run build` / `npx tsc -b` working is not evidence that Vitest will work.

**Current fix (already applied)**: the real `node_modules` was moved to `~/.cache/claude-node-modules/04_sticky_note/node_modules` (outside Dropbox), and `04_sticky_note/node_modules` is a symlink to it. This is required — the cache directory's **basename must literally be `node_modules`**, or Node's module resolution (which walks up the real, symlink-resolved path looking for a directory named exactly `node_modules`) breaks with `ERR_MODULE_NOT_FOUND` for packages like `@vitest/utils`.

**Implication for future work**: `npm install` inside `04_sticky_note/` will write through the symlink and work normally (npm follows the symlink transparently). If the symlink is ever missing/broken (e.g. after a fresh `git clone` elsewhere, or on another machine), just run `npm install` again from a normal (non-Dropbox) or fast location, or recreate the symlink pointing at a `node_modules` directory outside any Dropbox/iCloud-synced path. Do **not** try to "fix" this by setting the `com.dropbox.ignored` xattr on an in-place `node_modules` — that was tried and made things worse (triggered `errno -70` read failures, likely from Dropbox re-evaluating/dehydrating files mid-change).

## Source of truth: TASK.md

`TASK.md` (Japanese) is the spec for this project and must be followed exactly. Key points (as of the current version):

**What to build**: a one-screen sticky-note memo app.

**Required features**:
- Button to add a new sticky note
- Drag & drop to move notes
- Multiple selectable colors
- Persist position/content across browser reloads (no backend — client-side only, e.g. `localStorage`)
- Responsive design, smooth animations, minimal/simple UI

**Hard constraints**:
- Must use React
- Must use Tailwind CSS
- Must use shadcn where possible
- Dark mode is explicitly **out of scope** — do not implement it
- No database/persistence layer (client-side storage like `localStorage` is fine; no backend/DB)
- Keep Core Web Vitals in mind; UI must be easy to see and use

**Fixed implementation order** (all 9 steps complete):
1. Understand the existing implementation — done
2. Set up ESLint — **decided**: kept the pre-existing **oxlint** setup instead of adding/switching to ESLint (user confirmed); treated as satisfied by oxlint
3. Set up a test framework — done: Vitest + React Testing Library
4. Do the design — done, approved plan at `/Users/harayu/.claude/plans/fuzzy-crafting-puppy.md`
5. Write tests for the requirements first (TDD) — done, for both the data layer and UI components
6. Implement — done
7. Refactor — done (see the drag-handle fix noted above, found via manual browser testing)
8. Confirm all quality checks pass (lint, typecheck, tests, build) — done, all green
9. Write the spec into `README.md` — done

**Note**: all in-file comments must be written in Japanese.

There's also a "詰まりポイント" (pitfalls) section in `TASK.md` documenting a Tailwind CSS v4 setup issue from a prior attempt — when adding Tailwind, use `@tailwindcss/vite` (not `postcss.config.js`) and `@import "tailwindcss";` in CSS (v4 syntax), per that section.

## Commands

All commands run from `04_sticky_note/` (the actual project root; the repo root itself has no build tooling).

```bash
cd 04_sticky_note
npm run dev        # start Vite dev server
npm run build      # tsc -b (project-references typecheck) && vite build
npm run lint       # oxlint
npm run preview    # preview production build
npm run test       # vitest (watch mode)
npm run test:run   # vitest run (single run, use in CI / before commit)
```

Run a single test file: `npx vitest run src/path/to/File.test.tsx`. Run tests matching a name: `npx vitest run -t "pattern"`.

## Architecture notes

- Build tool: Vite 8, plugin `@vitejs/plugin-react`.
- TypeScript uses project references: root `tsconfig.json` references `tsconfig.app.json` (app source, bundler mode) and `tsconfig.node.json` (Vite config itself). Run `tsc -b` (as `npm run build` does), not plain `tsc`, to respect this.
- Linting is **oxlint** (`.oxlintrc.json`), not ESLint — a deliberate choice (see implementation-order note above), not an oversight.
- Testing: Vitest 4 + `@testing-library/react` + `@testing-library/jest-dom` + `@testing-library/user-event`, jsdom environment. Config lives in `vite.config.ts` (`test:` block, referenced via `/// <reference types="vitest/config" />`), with global test APIs enabled (`globals: true`, so no per-file `describe`/`it`/`expect` imports needed), jest-dom matchers loaded via `src/setupTests.ts`, and `pool: 'threads'` set explicitly. Test files should sit next to the source they cover as `*.test.tsx`/`*.test.ts`. See the Dropbox/`node_modules` gotcha above if tests hang or fail to find packages.
- Styling: Tailwind CSS v4 via `@tailwindcss/vite` (plugin added in `vite.config.ts`; `src/index.css` starts with `@import "tailwindcss";`, not the old `@tailwind base/components/utilities` v3 syntax).
- shadcn/ui: initialized via `npx shadcn@latest init --template vite -b radix -p nova -y` (Radix UI base, Nova preset). Config in `components.json`. **Known CLI gotcha on this project**: `shadcn add`/`init` resolves the `@/*` alias by reading `tsconfig.app.json`, but if that alias isn't already correctly configured when the CLI runs, it silently writes files into a literal `./@/...` directory instead of `./src/...` — check for a stray `@/` folder after running the CLI and move its contents into `src/` if so. The path alias itself lives in `tsconfig.app.json`'s `compilerOptions.paths` (`"@/*": ["./src/*"]`) with **no `baseUrl`** (TypeScript 6.x deprecates `baseUrl`; `paths` alone resolves relative to the tsconfig file, which is sufficient) — and the matching Vite-side alias is in `vite.config.ts`'s `resolve.alias`. Installed shadcn components live in `src/components/ui/` (`button.tsx`, `textarea.tsx`, `popover.tsx`); the `cn()` helper is in `src/lib/utils.ts`.
- Icons: `lucide-react` (pulled in by shadcn) is the icon set to use; the old scaffold's `public/icons.svg` sprite sheet has been deleted.
- Data layer: `src/types.ts` (`StickyNote`, `NoteColor`), `src/lib/colors.ts` (color → Tailwind class map), `src/lib/storage.ts` (defensive localStorage read/write, key `sticky-notes:v1`), `src/lib/constants.ts` (`NOTE_SIZE`), `src/hooks/useStickyNotes.ts` (state + CRUD + persistence, saves on every `notes` change — position updates are only committed on drag-end, not on every pointermove).
- UI layer: `src/App.tsx` wires `useStickyNotes` to `Toolbar` (title bar only — no button), `StickyBoard` (the draggable board, holds a `boardRef` used for drag clamping), and `Fab` (the floating "add note" button, `fixed bottom-right`). `StickyNoteItem` implements free drag via raw Pointer Events (no drag library) — see the drag-handle note above before changing which elements are `data-no-drag`. `ColorPicker` is a `Popover` + swatch buttons.
- Visual style: Google Material Design 3. Color tokens (Primary `#6750a4` etc.) live in `src/index.css` `:root`; note colors in `src/lib/colors.ts` use a Google Keep–style pastel palette (arbitrary hex Tailwind classes, e.g. `bg-[#fff8b8]`), not Tailwind's stock color scale. Elevation shadows are `.md-elevation-0`–`.md-elevation-4` classes; ripple feedback comes from `src/hooks/useMaterialRipple.tsx`, applied via a `.md-ripple` wrapper class + rendering `rippleNodes`. Both custom-class groups live in `src/index.css` inside **`@layer components`** — see the fix note above for why (must lose to Tailwind utilities like `.fixed`/`.absolute` when combined on the same element). Font is `@fontsource-variable/noto-sans-jp` (`wght.css`, all weights in one variable file) — do not reintroduce per-weight static font imports (`400.css`/`500.css`/`700.css` style or unrestricted `japanese-*.css`), they bloat the CSS bundle (was 341KB/113KB gzip and 130KB/41KB gzip respectively in testing) far more than the variable-font `wght.css` (still ~130KB/41KB gzip briefly, but avoids 3x duplicate font downloads across weights). `@fontsource-variable/geist`, `@fontsource/roboto`, and `@fontsource/noto-sans-jp` (static) are unused leftovers in `package.json`/`node_modules` — `npm uninstall` is blocked by this environment's tool permissions, so they were left in place; harmless (nothing imports them), but worth removing if permissions allow.
