# Contributing to BumpMessage

Thanks for helping make BumpMessage better! Keep the app focused on fast, understandable communication using a phone screen.

## Before you start

- Search the existing issues to avoid duplicating work.
- For a substantial new feature or architectural change, discuss it in an issue before implementation.
- Check the [product specification](SPECIFICATION.md) for current requirements.

## Development workflow

1. Fork the repository, clone it, and create a descriptive branch (for example, `fix/text-fitting`).
2. Run the app locally: `python3 -m http.server 8000`.
3. Keep changes small, and match the existing HTML, CSS and JavaScript conventions.
4. Run `node --test` with Node.js 24 and complete the relevant manual checks.
5. Increment the cache version in `sw.js` if cached application files have changed.
6. Open a pull request describing the problem, your solution, and how you tested it. Include a screenshot for visual changes.

## Design and code guidelines

- Prefer vanilla JavaScript and lightweight browser APIs over new runtime dependencies.
- Keep assets local, paths relative, and offline behavior intact.
- Render user input as plain text, never as HTML.
- Preserve accessible labels, visible keyboard focus, touch targets, and portrait/landscape behavior.
- Document the source and license of new third-party assets; do not commit credentials, private data, or generated working files.
- Add or update tests when changing application behavior or the emoji catalog.

## Manual browser checks

Use a current mobile browser or its device emulator. For PWA tests, serve through localhost or HTTPS.

- [ ] Every category renders and selecting a smiley opens the matching SVG at a large size.
- [ ] A long word, a hyphenated word, and a multiline message fit without splitting words or clipping.
- [ ] Empty input is rejected and text is limited to 50 characters, including emoji and composed text input.
- [ ] Each quick message opens immediately and Back returns to the text picker without changing the existing draft. Check that the buttons fit on a narrow phone screen and work offline.
- [ ] Back, browser Back, keyboard navigation, and returning to the input work correctly.
- [ ] Both views remain usable in portrait and landscape orientations.
- [ ] With the system or browser dark theme enabled, the application retains its light appearance and the SVG emoji colors remain unchanged on browsers supporting the automatic-darkening opt-out (including a check on Samsung Internet where available).
- [ ] The app installs where supported and can reopen offline after a successful initial online load.
- [ ] The Install app button opens the native prompt when supported, shows the instructions on iOS, and is hidden when running as an installed app. Canceling installation leaves the app usable.
- [ ] A changed cache version refreshes the installed app after deployment.

Automated tests use a DOM test double and verify logic and assets; they do not replace these real-browser checks.

Please keep discussion constructive, respectful, and focused on the project.
