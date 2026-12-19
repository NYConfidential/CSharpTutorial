# CSharp Tutorial — v0.1.0 (source preview)

A local-first React + TypeScript SPA for senior .NET interview preparation, derived from the A037 tutorial configuration. JSON documents are the portable persistence format. The web application does not require a database server, paid hosting, or an AI API key. An Android wrapper can be generated with Capacitor.

## Windows quick start

Prerequisites: Node.js 22.12+ (or a compatible current LTS), npm, an Internet connection for the initial dependency install, and optionally VS Code. Extract the ZIP; open a terminal in the directory containing `package.json`.

```powershell
npm install
npm run dev
```

Open the localhost URL printed by Vite. The initial reading position is `M4.L1.T1.St1.E05.B`. To stop the development server, press Ctrl+C. npm installs third-party packages; no `node_modules` or prebuilt `dist` is included. Commit the generated `package-lock.json` before pushing to GitHub, then use `npm ci` for reproducible subsequent installs. Dependency versions in this initial package are compatible-version ranges, not a verified lockfile.

```powershell
npm run typecheck
npm run lint
npm run test
npm run validate:baseline
npm run validate:core
npm run build
npm run preview
```

`npm run format` formats the editable source using Prettier. The original baseline is excluded by default to preserve its exact source. Prettier settings, ESLint flat config, editor settings, TypeScript settings and test settings are all editable. ESLint uses import/export sorting, unused import and React Hooks rules. Sorting warnings can be fixed via `npx eslint . --fix`.

**Verification status:** See `docs/VALIDATION.md`. The baseline and dependency-free TypeScript core have been compiled and tested in the generation environment. The npm registry could not be resolved there, so dependency installation, full React compilation, ESLint, Prettier, Jest, browser rendering, PWA installation, and native Android execution remain to be verified on your machine. This is a source preview, not a guaranteed production build.

## Included data

- The full canonical curriculum: 21 teaching modules, 123 lessons, 269 topics, 606 subtopics (1,019 nodes). M0 remains a non-teaching settings concept; M15 remains deferred unless explicitly selected.
- The two original A037 TypeScript files, unchanged byte-for-byte, under `src/core/baseline/`. Their reconstructed A036/A035 source hashes and all 25 policy sections are preserved.
- JSON projections of curriculum and configuration, and a publication manifest.
- One reconstructed draft teaching topic, M4.L1.T1 Semantics, with the existing heading/example IDs, E05.B reading position, expected code outputs, reference overviews and starter questions. It is **not** a verbatim transcript or the completed 21-module tutorial. Other units show their canonical outline and an import/generation request until their content is available. No C# examples were execution-tested here.
- Initial 14-item selection history and no confirmed active formal quiz score. The default snapshot contains this historical checkpoint for continuity. New progress is not written to the repository.

## Project structure

```text
CSharpTutorial/
  src/
    app/             Redux store, app shell and course context
    components/      Breadcrumbs, headings, code, references and navigation
    core/            Domain contracts, engine and Zod schemas
      baseline/      Original authoritative A037 migration files (preserved)
    features/        Quiz and JSON backup/import
    pages/           Reader, Contents, Progress, Configuration
    persistence/     IndexedDB and Capacitor Filesystem adapters
    services/        RTK Query for published JSON content
  public/data/       Configuration, curriculum, manifest and individual documents
  scripts/           Standalone validation and content indexing
  tests/             Jest + React Testing Library
  docs/              Data contract, validation, deployment and collaboration
  .github/workflows/ CI and optional Pages deployment
  .vscode/           Editable settings and extension recommendations
```

## Architecture and state

React Router uses hash routes for deep links and static hosting, e.g. `#/read/M4.L1.T1.St1.E05.B`. Redux Toolkit tracks reading state; RTK Query loads the published JSON. Material UI handles presentation, and AG Grid Community displays progress and scored assessments. The browser/PWA repository saves a single private JSON snapshot transactionally in IndexedDB. The Capacitor repository saves JSON in the app's private filesystem and uses the native share sheet for backup export. Native file writes are serialized but not a crash-proof database transaction. Export regular backups. Browser or Android app data can be cleared by the platform/user.

The source repository is not the runtime database. Published lessons are read-only assets; locally imported lessons and explanations are device-specific overrides. **No automatic cross-device synchronization or remote writes are implemented.** Transfer a backup via the Data dialog to another device. Do not commit private backups to a public repository.

Navigation and previously saved content do not call AI. Explain shows the stored explanation or a starter explanation and offers a copyable request for ChatGPT. Import the returned JSON document via Data. There is no API key, no server, no ChatGPT connection and no generated content billing in this release. New lessons are not magically generated by opening an empty outline. The original master continues to govern AI generation in your ChatGPT project; the SPA renderer does not assert that every A037 teaching or UI policy has been implemented or that imported material is correct.

## Publishing content and changes

See `docs/CONTENT.md`. To publish a new or edited JSON document, put it under `public/data/topics/` using its canonical reading-unit ID as filename, then:

```powershell
npm run content:index -- 0.1.1
npm run test
npm run build
```

This updates the manifest. The bundled configuration JSON is a generated projection of the authoritative baseline, not an independent editable policy source. A future policy consolidation must review all files, reconcile original policies with derived runtime behavior, validate cross-references and tests, record size/performance changes, and preserve reading state. Do not bypass the full-file-read requirement for AI teaching requests. The baseline validation script intentionally pins original hashes; a deliberate new baseline requires documented, authorized hash and test changes.

## GitHub / PWA / Android

See `docs/DEPLOYMENT.md` for exact commands. GitHub Pages is suitable for public static course content under the applicable free-plan limits. A private Git repository does not automatically imply private or free Pages hosting. The included Pages workflow is manual until you configure hosting. No repository has been created or connected for you.

A deployed HTTPS PWA can be installed on Android through Chrome's install/add-to-home-screen action and can use cached published assets after the initial successful load. The Android APK requires the generated Capacitor platform project, Android Studio/JDK/SDK and a build on your machine. The Android wrapper source is generated on demand, not included in this ZIP.
