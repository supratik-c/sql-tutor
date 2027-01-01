# 0012: Folder structure and styles

**Status:** Accepted (2026-12-29). Changed on 2026-12-31: added `tests/fixtures/`.

## Context

The site, the content pipeline, and the tests share one repository. The pipeline runs the engine and the checker in Node.js, so these parts must not depend on the screens.
AI will probably write most of the code. Each file therefore needs one clear location.
The site has few pages, but the lesson page has many parts.

## Decision

### Folders

```text
content/             lessons and databases (ADR 0004 and ADR 0007)
pipeline/            validation of the content, and the Vite plugin
public/              files that the build copies without a change, such as the site icon
src/
  config.ts          settings that we expect to change
  content/           schema and types of the content files
  checker/           comparison of results
  engine/            database and Web Worker
  progress/          saved progress
  ui/                everything that uses React
    main.tsx         start file
    App.tsx          selects the page
    routes.ts        reads the address after the #
    styles/          shared styles
    components/      parts that two or more pages use
    pages/
      home/
      lesson/
      not-found/
tests/
  unit/              fast tests in Node.js
  e2e/               tests that need a real browser
  fixtures/          invented content for the browser tests
```

- Create a folder when its first file exists.
- Put a part in the folder of its page. Move it to `components/` when a second page uses it.
- Use `PascalCase` for a component and its style file, such as `HintList.tsx` and `HintList.module.css`. Use `kebab-case` for all other files and folders.
- Do not write the settings from `src/config.ts` in other files.

### Imports

| Folder | Can import from |
| --- | --- |
| `src/content/`, `src/progress/` | No other project folder |
| `src/checker/` | `src/content/` |
| `src/engine/` | `src/checker/`, `src/content/` |
| `src/ui/` | All of `src/` |
| `pipeline/` | `src/engine/`, `src/checker/`, `src/content/` |

- Only `src/ui/` can import React.
- Only `src/ui/` can import `src/config.ts`. It gives the settings to the other parts as inputs.
- `src/ui/` imports only types from `src/content/`, so that the validation package is not in the site.
- A page does not import from the folder of a different page.
- Lint rules enforce this table.

### Pages

| Address | Page | Content |
| --- | --- | --- |
| `#/`, or no `#` | Home | Welcome text, list of lessons with their completion status, and the export and import of progress |
| `#/lessons/<name>` | Lesson | One template for all the lessons. The content files supply the differences. |
| All others, and unknown lesson names | Not found | A message and a link to the home page |

- The home page calculates the completion status from the [progress store](0003-progress-storage.md) and the list of questions. It does not save the status separately.
- States such as "the engine is loading" belong to a page. They are not pages.
- The host answers an unknown path without a `#`, such as `/abc`. The plan for Cloudflare will decide if the site needs a file for this case.

### Styles

Use [CSS Modules](https://vite.dev/guide/features.html#css-modules), which Vite supports without a package.

- Each component with its own styles has a file next to it, such as `HintList.module.css`.
- `styles/tokens.css` defines the colours, the spacing, and the fonts as CSS variables. Other style files use these variables, not their own colour values.
- `styles/base.css` contains the styles for HTML elements, such as headings, lists, and tables. It also styles the lesson text, because HTML from Markdown has no component classes.
- `base.css` uses `@layer base`, so that the styles of a component always have priority.
- Use normal CSS, which includes nesting. Do not add Sass, a style library, or a second style method.
- A package can bring its own styles, such as the editor. Change them only in the component that uses the package.

## Alternatives

| Option | Reason against it |
| --- | --- |
| One global CSS file | All the class names are global. A change for one page can break a different page, and unused styles are hard to find. |
| Tailwind CSS | AI tools know it well. However, it adds two packages and long class lists. Its [reset](https://tailwindcss.com/docs/preflight) also removes the heading and list styles that the lesson text needs. |
| Styles in TypeScript, such as vanilla-extract | Finds misspelt names, but adds a package and a build plugin. This is useful for a large design system, not for three pages. |
| One flat folder for all components | Fewer folders, but it does not show which page uses a part. |

## Consequences

- A developer can find the code and the styles of a part from its page.
- TypeScript does not find a misspelt class name in a CSS Module. We must see this error in the browser.
- A later dark mode mainly changes `tokens.css`.
- A new page needs a folder in `pages/` and an address in `routes.ts`.
