# Kanban Board App

[![License: Evaluation Only](https://img.shields.io/badge/License-Evaluation--Only-red)](LICENSE)

A Trello-style Kanban board built with React, TypeScript and Feature-Sliced Design. It runs fully in the browser: no backend, no account, data stays in `localStorage`.

**Live demo:** https://kanban-board-app-kappa.vercel.app/

## Features

- **Sample board on first visit**: a fresh browser opens a localized demo board with realistic cards and due dates. It follows the language switcher and is not saved until you change something; existing saved data is never replaced by it.
- **Multiple boards**: create, rename, switch and delete boards; each board keeps its own columns and cards.
- **Drag and drop**: reorder columns and move cards within or across columns with mouse, touch or keyboard.
- **Cards**: title, description and optional due date, with overdue / due today / upcoming badges.
- **Calendar view**: monthly calendar of the active board's cards by due date.
- **Backup and restore**: export all boards to a versioned JSON file (download, or share where supported) and import it back after reviewing a summary.
- **Languages**: Spanish (default at the root route), English (`/en`) and German (`/de`), chosen by `?lang=`, the URL prefix or the saved preference, in that order, and switchable at any time. The browser language never redirects, so each language keeps its own address.
- **Light and dark themes**, following the system preference by default.

## Stack

- React + TypeScript (strict)
- Zustand (state and `persist` middleware)
- @dnd-kit/react (drag and drop)
- React Router (board and calendar routes)
- CSS Modules (styling) and lucide-react (icons)
- Vite (build), Vitest + Testing Library (tests), ESLint with Feature-Sliced Design rules

Exact versions live in `package.json`.

## Getting started

Requires Docker with Linux containers and Compose (use `.\dev.cmd` in Windows PowerShell/cmd or `./dev` in POSIX):

```bash
./dev prepare
git config core.hooksPath .githooks
./dev start
```

## Scripts and gates

```bash
./dev verify              # Run all repository gates declared in gates.txt; the full run is the pre-push hook's
./dev verify -- <label>   # Before a commit, the gates the change can move
./dev start               # Start the dev server (stop with ./dev stop)
./dev build               # Type-check + production build
./dev typecheck           # TypeScript project build (tsc -b)
./dev lint                # ESLint: architecture, TypeScript and React hooks rules; a warning is red
./dev format              # Prettier formatting check (./dev format-fix to format)
./dev tests               # Vitest: the app tests (jsdom), and the lint cases and the build tooling (node)
./dev start --preview     # Preview the production build
```

Git hooks (`.githooks/`): `commit-msg` validates the commit message format (`tools/board/commit_message.py`), and `pre-push` refuses to push with uncommitted or untracked files or out-of-date indices and runs the project launcher's verification (`tools/board/pre_push.py`).

## Architecture

Feature-Sliced Design: `docs/ARCHITECTURE.md` rules the shape of the code and says what enforces each rule; `AGENTS.md` and `.agents/skills/` hold the working rules and the project conventions.

The [design guide](DESIGN.md) says who the interface is for, which visual and interaction decisions it has taken, where each one is made and how to check them in a browser.

Crawlers do not run the app's JavaScript, so the build writes what they read: the social preview of `index.html` and the files for crawlers and AI agents (llms.txt, robots.txt, sitemap.xml), all from one source, `tooling/agent-files/site.ts`. It also writes 404.html, which the host returns with HTTP 404 for any address that is not a route of the app.

## License

**© 2026 Gonzalo Martínez García. All rights reserved.**

This software is **proprietary** and is provided for **evaluation purposes only**.
- **Unauthorized copying**, modification, distribution, or use of this software, via any medium, is strictly prohibited.
- **Personal use for other portfolios is not allowed.**
- See the [LICENSE](LICENSE) file for full terms and conditions.
