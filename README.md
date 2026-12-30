# Tab Volume

A Chrome extension with per-site volume and audio effects.

- Volume from 0% to 200%, with 100% as the default.
- Mono and a 10-band equalizer from 31 Hz to 16 kHz, adjustable by ±12 dB per band.
- Compressor with threshold, knee, ratio, attack, release, and makeup gain.
- Stereo-linked sample-peak limiter with adjustable ceiling and release.

## Install

1. Download the ZIP from [GitHub Releases](https://github.com/avin/tab-volume/releases/latest) and extract it.
2. Open `chrome://extensions` in Chrome 116 or later.
3. Turn on **Developer mode**, select **Load unpacked**, and choose the extracted folder containing `manifest.json`.

## Use

Click the toolbar icon in a tab to apply its site's profile. Chrome requires this click for each new tab. Audio processing continues after the popup closes. Use the processing switch to bypass the effects for that tab.

Changes save locally in Chrome and apply to other tabs of the same hostname where processing is already active. Subdomains have separate profiles. **Reset** restores all controls for the current hostname.

Each effect has a **Preset** menu. Editing its controls saves a **Custom** preset for that site. You can switch to a built-in preset or **Default** and recall **Custom** later.

The extension processes tab audio on your device. It stores settings locally and requests access to the active tab when you open the popup.

## Development

Requires Node.js 22.22.1 or later.

```sh
npm ci
npm run check
npm run build
```

Load `dist` as an unpacked extension. Use `npm run dev` to rebuild on file changes, then reload the extension in Chrome. Husky runs lint-staged with Oxlint and Oxfmt before each commit.

## Release

Keep the version in `package.json`, `package-lock.json`, and `public/manifest.json` in sync. Push a matching tag such as `v1.0.0` to run the GitHub Actions checks and publish a ZIP on GitHub Releases.
