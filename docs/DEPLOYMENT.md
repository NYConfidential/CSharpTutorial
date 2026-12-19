# Deployment and collaboration

## GitHub repository

Create an empty repository in your GitHub account (private if you want to keep source private). From the extracted project root:

```powershell
npm install
git init
git add .
git commit -m "Initial CSharp Tutorial SPA"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPO.git
git push -u origin main
```

Replace the remote URL with your actual repository URL. Review staged files before committing. Never add credentials, keystores, exported private backups or `node_modules`. The source baseline contains the historical E05.B checkpoint. If you decide to publish the repository, be aware that the historical bookmark metadata and all bundled lesson data will be visible. There is no authentication layer in the static website.

Use `feature/*` branches, pull requests and CI. To share a change with ChatGPT without repository access, attach `git diff`, a commit patch (`git format-patch -1 HEAD`), or a clean committed snapshot (`git archive --format=zip --output=CSharpTutorial.zip HEAD`). Direct access to a private repository requires an appropriately authorized GitHub integration; pushing to GitHub alone does not grant access. Do not send tokens or passwords in chat.

## Free static web hosting / PWA

1. For GitHub Pages, check current repository/plan eligibility. The usual free option is a public repository. For private content, select an eligible private hosting configuration or use the local Android app with manual imports.
2. In repository Settings -> Pages, select GitHub Actions as the source.
3. Run the `Deploy web PWA` workflow manually. It installs, validates, tests, builds and deploys `dist`.
4. Open the deployment URL. On Android Chrome, use Install app / Add to Home screen when available. After successful installation and precaching, previously published data should be accessible offline. Verify this on your device.
5. For future releases, publish a versioned content manifest and redeploy. PWA service-worker updates can install the new web bundle. Browser storage remains per-origin; changing origin creates a separate storage space. Export a backup before migration.

No remote database is required. GitHub Pages is a static host, not a write API or private progress service. You can instead upload `dist` to another HTTPS static host. Actual free-tier eligibility and usage limits depend on the provider.

## Native Android APK

Install Android Studio with the compatible JDK and Android SDK for Capacitor 7 (follow the generated project's Gradle requirements). In the project root:

```powershell
npm install
npm run build
npm run android:add
npm run android:sync
npm run android:open
```

`android:add` is needed once and creates the native platform directory. In Android Studio, use a connected tablet or emulator and Run. Generate a signed APK for repeat installation outside development; keep its signing key private and use the same key and application ID for updates. Increase Android versionCode for releases. Do not publish a debug build as production. Review generated Android permissions and platform dependencies. Native builds are not validated in this package.

On an APK, bundled web assets change via `npm run android:sync` plus an updated build. Local JSON documents can be imported without rebuilding. Native JSON backup export uses the Capacitor share sheet. Because the native app uses the same React codebase and a platform repository adapter, no separate UI implementation is needed. Capacitor itself does not provide a free remote update server or cloud synchronization.

## AI and ChatGPT

This release has no OpenAI API or MCP integration. The existing ChatGPT project remains the authoring environment, and JSON import/export transfers content between it and the application. To use ChatGPT as an embedded presentation target in the future, a separately authorized integration and its hosting/runtime must be designed and tested. Uploading these source files to the project does not run the React SPA inside the ChatGPT Android app.
