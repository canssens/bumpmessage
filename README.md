<div align="center">
  <img src="icons/icon-192.png" width="96" height="96" alt="BumpMessage logo">
  <h1>BumpMessage</h1>
  <p><strong>Say it without saying a word.</strong></p>
  <p>Turn your phone into a big, readable message board — with an emoji or a few words.</p>
  <p>
    <a href="#features">Features</a> ·
    <a href="#getting-started">Getting started</a> ·
    <a href="#install-on-your-phone">Install</a> ·
    <a href="#development">Development</a> ·
    <a href="#contributing">Contributing</a>
  </p>
  <p>
    <img src="emojis/1f60e.svg" width="48" height="48" alt="Cool face">
    <img src="emojis/1f44d.svg" width="48" height="48" alt="Thumbs up">
    <img src="emojis/1f973.svg" width="48" height="48" alt="Party face">
    <img src="emojis/2764.svg" width="48" height="48" alt="Red heart">
  </p>
  <p>Progressive Web App · No account · No build step · Offline-ready</p>
</div>

## Why BumpMessage?

Sometimes a look is not enough, a text message is too slow, and shouting across a room is not an option. BumpMessage lets you show something someone can read at a glance, directly on your screen.

Use it to cheer on a friend, send a silent hello across a room, celebrate a moment, or quickly display a name, a direction, or a short message in a noisy place.

## Features

| | Feature |
| --- | --- |
| **Smiley mode** | Choose from 76 colorful Noto Emoji illustrations, grouped by feelings, reactions, celebrations, and symbols. |
| **Text mode** | Display a custom message of up to 50 characters. The font adjusts to the available space while keeping words intact. |
| **Quick messages** | Choose from 20 ready-to-display phrases with a single tap, without typing or changing your custom message. |
| **Sharp at any size** | Local SVG emoji artwork stays crisp when enlarged. |
| **Mobile-first** | A high-contrast display adapts to portrait and landscape, with large touch targets and keyboard-accessible controls. |
| **Installable PWA** | Add BumpMessage to your home screen and launch it in full-screen mode where supported. |
| **Offline-ready** | Once the service worker has successfully installed, the app's core screens and all picker emojis are cached locally. |
| **Lightweight** | Plain HTML, CSS, and JavaScript. No framework, package installation, database, or backend required. |

## Getting started

### Run locally

You only need a modern web browser and a static file server. For example, with Python 3 installed:

1. Clone this repository using the URL provided by GitHub's **Code** button, or download and extract its ZIP archive.
2. Open a terminal in the project directory.
3. Start the server:

   ```sh
   python3 -m http.server 8000
   ```

4. Open [http://localhost:8000](http://localhost:8000).

Simply opening `index.html` also lets you try the core interface, but service workers and PWA installation require a supported secure context (HTTPS or localhost).

### Display a message

- Select **Smiley** and tap any illustration to enlarge it immediately.
- Or select **Text**, enter your message, and tap **OK**.
- Tap any **Quick messages** button below the text form to display the phrase immediately.
- Use **Back** to return to the picker or edit your existing message.

## Install on your phone

Open an HTTPS-hosted BumpMessage instance in a supported mobile browser.

- **Android (Chrome) and supported desktop browsers:** tap **Install app** in the header to open the native installation prompt. If the button is unavailable, check your browser's install menu.
- **iPhone/iPad:** tap **Install app** for the step-by-step guide, then use Safari's Share menu and choose **Add to Home Screen**. Enable **Open as Web App** if the option is shown.

The exact installation labels and full-screen behavior depend on your browser and operating system. The button is hidden in installed app mode; support for direct installation varies by browser. Allow the initial online load to complete before using the installed app offline.

## Deployment

BumpMessage is a static website. It can be hosted on GitHub Pages or any HTTPS-enabled static hosting service without a build command.

### GitHub Pages

1. Push the repository to GitHub.
2. Open the repository's **Settings → Pages**.
3. Choose **Deploy from a branch**, select your default branch (usually `main`), and select the root (`/`) folder.
4. Save and wait for GitHub to publish the site. Open the URL shown in the Pages settings and test installation and offline use.

All application paths are relative, so deployment under a repository subpath does not require configuration changes. See the [official GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Development

### Technology stack

- **HTML5** — semantic app screens and controls.
- **CSS** — responsive layouts and [Simple.css](https://simplecss.org/) for baseline styling.
- **Vanilla JavaScript** — navigation, text fitting, emoji catalog, and input handling.
- **Web App Manifest and Service Worker** — app installation and offline caching.
- **Noto Emoji SVGs** — locally stored, resolution-independent artwork.

### Project structure

```text
BumpMessage/
├── index.html             # Application entry point
├── styles.css             # Layout, responsive styling and display modes
├── app.js                 # Navigation, rendering and text fitting
├── install.js             # Native installation prompt and iOS installation guide
├── emoji-catalog.js       # Shared picker catalog and SVG path mapping
├── emojis/                # 76 SVG assets, license and source attribution
├── icons/                 # App, home-screen and maskable icons
├── manifest.webmanifest   # PWA installation metadata
├── sw.js                  # Service worker and offline asset cache
├── tests/                 # Dependency-free automated checks
├── .github/               # CI and contribution templates
└── SPECIFICATION.md       # Product requirements and acceptance criteria
```

### Run the tests

Install [Node.js](https://nodejs.org/) 24 or compatible newer LTS, then run:

```sh
node --test
```

No `npm install` is required. The tests verify catalog and asset consistency, PWA manifest and cache configuration, and key rendering and text-input behavior using a lightweight DOM test double. GitHub Actions runs the checks on pushes and pull requests.

For browser-level verification (including visual layout and offline installation), follow the [manual checklist](CONTRIBUTING.md#manual-browser-checks).

### Update the emoji catalog or publish a change

1. Edit `emoji-catalog.js` and include the corresponding SVG in `emojis/`.
2. Preserve the upstream attribution and license for any third-party asset.
3. Run the tests and verify the app on a mobile-sized viewport.
4. Increment the version in the `CACHE` constant in `sw.js` whenever cached application assets change, so installed PWAs receive the update after deployment.

The picker and service worker share the same catalog; adding an emoji there also includes its asset in the offline pre-cache.

## Privacy and limitations

BumpMessage displays content on your own device. It does not send entered messages to a backend, require an account, or include application analytics. Message state may be retained by the browser's history during navigation.

The optional Simple.css stylesheet is loaded from a CDN when available; the local stylesheet allows the app to operate without it. Static hosting and the CDN may receive ordinary HTTP request metadata. The SVG picker artwork is bundled locally and makes no external image requests.

The app does not send messages to other devices, synchronize content, or keep the screen awake. Emojis typed into a custom text message use the device's native emoji font, unlike the SVG picker.

## Contributing

Bug reports, ideas, and small focused improvements are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow and testing checklist, and [SECURITY.md](SECURITY.md) for confidential vulnerability reporting.

## Credits and licensing

- [Google Noto Emoji](https://github.com/googlefonts/noto-emoji) — picker artwork, copyright Google, Inc., under the Apache License 2.0. See the [asset license](emojis/LICENSE) and [source attribution](emojis/SOURCE.md).
- [Iconify Noto collection](https://github.com/iconify/icon-sets/blob/master/json/noto.json) — source data used to export the standalone SVG files.
- [Simple.css](https://simplecss.org/) — lightweight baseline stylesheet.

A license for BumpMessage's own code has not yet been selected. The third-party assets retain their respective licenses.

---

<div align="center">
  <strong>Small message. Big impact.</strong>
</div>
