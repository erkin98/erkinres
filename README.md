# erkinres

The portfolio of Erkin Qarayev, a software engineer. Live at <https://erkinres.netlify.app>. Built with Next.js 16 and React 19.

On larger screens the site is a working desktop in the style of Windows 98: windows, a Start menu, a task bar and shortcuts. The portfolio is in its windows, and its command prompt runs the real permission engine of [minitui](https://github.com/erkin98/minitui) in the browser. Smaller screens, printers, search engines and readers without JavaScript get the same portfolio as an ordinary page.

## Tech stack

- **Framework:** Next.js 16 (Turbopack)
- **UI:** React 19, Tailwind CSS 3 with colour tokens in `app/globals.css`, Radix menus
- **Fonts:** Arimo and PT Mono
- **Command prompt:** minitui's permission engine in a web worker, with its bash parser as WebAssembly
- **Blog:** Markdown files rendered with marked
- **Language:** TypeScript

## Getting started

You need Node 22.18 or newer, because the tests are TypeScript files that Node runs directly, and pnpm.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

## Checks

`pnpm install` turns on a Git hook (`.githooks/pre-commit`) that runs the type check and the tests before every commit. `git commit --no-verify` skips it once.

The browser tests in `e2e` use the finished site as a visitor would, in Chromium, Firefox and WebKit:

```bash
pnpm exec playwright install   # once, to fetch the browsers
pnpm build
pnpm test:browser              # add --project=chromium for one browser
```

On GitHub, `.github/workflows/ci.yml` runs all of this for every pull request and for `main`.

## Project structure

```
app/                    # Pages, share image, and the styles: globals.css, desk.css for the desktop, print.css
components/desktop/     # The desktop: windows, Start menu, task bar, clock
components/programs/    # Command prompt, pull request window, Notepad, Minesweeper and Paint
components/content/     # What the portfolio windows show
content/                # Blog posts, and the pull request diffs that the prompt and the pull request window show
e2e/                    # Browser tests
engine/                 # Builds public/engine from a pinned commit of minitui
lib/                    # Portfolio text, window rules, the prompt's files, notes and the post reader
```

## Editing the portfolio

Projects, experience, skills and pull requests are lists in `lib/content.ts`. The introduction is in `components/content/about.tsx`, with a plain-text copy for the prompt in `lib/portfolio-files.ts`. The CV is `public/Erkin_Qarayev_CV.pdf`; replace the file to update it.

To add a pull request, add a line to `PULL_REQUESTS` with the date and size GitHub shows. To show its code on the desktop, save `https://github.com/<org>/<repo>/pull/<number>.diff` as `content/pull-requests/<repo>-<number>.diff`, then run `pnpm test`.

## Writing a post

Add `content/blog/<address>.md`. The file name becomes the address, so use only a-z, 0-9 and hyphens. Title, summary and date are required:

```
---
title: Post title
summary: One or two sentences for the list and link previews.
date: 2026-12-24
draft: true
---

Markdown text.
```

Drafts show only in `pnpm dev`. Remove the `draft` line to publish. A mistake in the header or file name stops the build with a message. Once a post is published, the blog is in the menus, and its window, with the newest post, is open at the start.

On the desktop the Blog window is a help book: the posts and their sections (`##` headings) on the left, the text on the right. Each has an address such as `/#post-<address>`, so Back works. The text is part of the home page. On small screens there is a list instead, and a post has a page of its own.

## Windows

Which windows are open, and in what order, is one list in `lib/desk.ts`. A window's place comes from `app/desk.css` until someone moves it, so "Tidy windows" only has to forget the moves, sizes and minimising. A new window needs its name in `WINDOW_IDS` there and its place in the stylesheet.

The page is a desktop from 1200 by 580 pixels, the smallest size at which the opening windows fit without covering each other. Below 1279 pixels wide the pull request list leaves out its dates. The condition is in `lib/desk-media.ts` and `app/desk.css`, and a test keeps the two equal.

## Pull requests

On the desktop, a pull request opens in a window with its change, read from `content/pull-requests`. GitHub does not let other sites show its pages. A change without a saved diff there gets its size and a link. With Ctrl or ⌘ held down, on small screens and without JavaScript, the links go to GitHub. A test compares every saved diff with the size in `lib/content.ts`, copied from GitHub.

## Command prompt

The engine decides about every command, and nothing is ever run. `ls`, `cat`, `cd`, `pwd`, `echo` and `whoami` only read the portfolio, which `/files.json` holds as text files. `lib/starting-rules.ts` allows the exact commands that read those files; everything else, `echo` included, asks or is refused. The engine loads when the pointer or the focus comes near.

Its source is not changed. `engine/shims` replaces the few Node modules it uses, and `engine/worker.ts` passes commands in and verdicts out. An engine that cannot load its grammar refuses everything, so the worker first proves that it can read a command; if it cannot, the prompt says so and shows no verdict. A test fails when the built engine is older than these files. To rebuild it from a checkout of minitui, run `pnpm install` there first, then:

```bash
node engine/build.mjs ../minitui
```

## Minesweeper and Paint

Both are under Start, Programs, and are downloaded when first opened. Minesweeper's rules are in `lib/mines.ts`: the first step is always safe, F or a right-click sets a flag, and a number with all its flags set opens the cells around it. Paint draws without smoothing, so that Fill has clean edges, and saves a PNG.

## Accessibility

- Every window action works with the mouse, with touch, and with the keyboard: a window's own menu can move and resize it with the arrow keys
- Closing or minimising a window moves the focus to the next one
- Shortcuts open with one click, tap or Enter
- No animations
- Minesweeper can be played with the keyboard alone. Paint's tools have buttons, but drawing needs a pointer
- Skip navigation link, and works without JavaScript
- Prints on A4 with the whole portfolio, whatever is open

## License

[MIT](LICENSE), except for the parts listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
