# Sanctuary Motion 1.8.0

Sanctuary Motion makes seamless, customizable video backgrounds for church screens and livestreams. The editor and exports work offline. This source kit is for building and testing; it is not a signed installer.

## New in 1.8.0

- **Cleaner video for ProPresenter:** MP4 exports now use standard BT.709 video levels and say so in the file, so ProPresenter, QuickTime, projectors and stream encoders show the colors as designed. A fixed, fine dither keeps dark gradients from breaking into visible bands. If a computer's encoder can't take these frames, the export quietly uses the browser's own conversion as before.
- **Sharper files at the same size:** The encoder tries H.264 High profile first, then Main, then the original Baseline, so the same bitrate keeps more gradient detail wherever the computer supports it.
- **Export all favorites at once:** Tap the heart on the looks you want, then choose **Export → Export favorites as ZIP**. Each favorite is rendered with the current size, frame rate, quality, title and finishes, just as if you picked it and pressed Download video, up to 30 at a time. Imported video and the countdown are left out. Unzip and import the MP4s into ProPresenter as usual.

## New in 1.7.0

Choose **Pack Studio · Sanctuary** for 12 new mountain, cathedral and contour loops. Use **Surprise me** to explore the current search, category or favorites without repeats until the pool runs out. Imported video is excluded.

## New in 1.6.0

- **Service Pack:** Open **Service** to export a single ZIP with a 5:00 countdown MP4, seamless worship MP4, matching welcome and sermon PNGs, and an optional transparent speaker PNG. A cue note and the editable project come along. Unzip and import the media into ProPresenter as usual; the app does not edit your playlist or start playback.
- **Editable projects:** Save a `.sanctuary.json` file and open it on another computer. Colors, effects, framing, text, layer positions, timer fonts, and output settings remain editable. The workspace autosaves locally, and opening a different project keeps one previous-workspace recovery point. Imported video keeps only its filename: move the footage separately and relink it in Design.
- **Match your artwork:** Choose a PNG, JPEG, or WebP to pull a matching background and accent palette from it. Nothing is uploaded and the artwork is not embedded.
- **Wider custom screens:** Enter dimensions up to 4,096 pixels per side and no more than the area of 4,096 × 2,160. The exact output depends on the MP4 encoder; the Service panel shows both loop and countdown dimensions. The countdown stays capped at HD-class dimensions so long exports are practical.

The two MP4s in a Service Pack require a compatible H.264 encoder. If the preflight rejects your sizes or frame rate, use the desktop app or a compatible current Chrome/Edge and try a smaller size or rate. Cancel leaves no incomplete ZIP.

## New in 1.5.2

- **Drag to place:** Grab the backdrop, title banner, lower third, or countdown directly in the preview. Add a finish and pick it in the preview’s move-layer selector to position it independently. With a preview handle focused, use arrows to nudge or Home to reset. Positions are saved locally and included in exports.
- **Five rebuilt cross looks:** Each is drawn as one cohesive shape, with distinct glass, gold, carved wood, light, and bronze treatments.
- **Loop lengths that fit the artwork:** Motion suggests a duration for the cinematic scenes and redesigned crosses; drag the duration slider to override it. The service countdown stays exactly five minutes.
- **Countdown typography:** In **Layers → 5-minute countdown → Number font**, choose one of six type styles. The caption is unchanged.

## New in 1.5.1

The 12 Cinematic scenes have more visible, image-anchored movement. Waterfall Amen now moves the water and the spray separately while the rocks stay in place. The backdrop library was also reviewed at phone size for pacing and lyric clarity. Motion is still adjustable, and the five-minute countdown and lower thirds are unchanged.

## New in 1.5

- **12 Cinematic backdrops:** Original photo-style artwork with adjustable camera motion and localized details, including falling water, drifting mist, candlelight, and wind in a meadow. Use **Cinematic / Realistic** in the look library. The photo assets are bundled and work offline. [See the designs](docs/cinematic-designs.md).
- **All 428 existing looks refined:** Individual loop checks and updated grading, light accents, and motion by scene. Keep brighter highlights at the edges for easier lyric reading. The original renderer remains available with **Enhanced lighting & detail** off.
- **Desktop preview:** The Windows setup EXE and both Mac DMGs are built together. [Find preview downloads on GitHub Releases](https://github.com/holyspider/sanctuary-motion/releases). Preview builds are not signed public installers.

## New in 1.4

- **231 additional original backdrops:** Browse and search the expanded library. Each design is rendered procedurally, with selectable palettes and options, and can also serve as a layered finish. The public motion-pack catalog was a reference for range and variety; no third-party footage, artwork or paid assets are included.
- **Five-minute countdown:** Choose any backdrop, then go to **Layers → 5-minute countdown**. Set the timer's caption, color and placement. In **Export**, select **Download 5:00 countdown**. The backdrop repeats underneath. Play the exported countdown once, not in a loop.
- **Lower thirds:** In **Layers → Lower third**, enter a name and an optional second line. Choose a style, placement and colors. Include it in a normal still or video, or save a transparent PNG for a separate layer.
- **Add to ProPresenter:** In the Windows or Mac desktop app, go to **Export → ProPresenter**. Choose a media folder you own the first time; after setup, the button saves a video/countdown MP4, PNG still, or transparent lower-third PNG there without overwriting an existing file. Select **Show last file** to reveal it, then drag it into the ProPresenter Media Bin or use ProPresenter's import controls. Sanctuary Motion does not edit ProPresenter's workspace, insert items into a playlist, or start live playback. Browser users can download the file normally.

## Continuous weather loops

Rain and snow travel downward at a constant rate across the loop boundary. Particles recycle offscreen on staggered paths. For a slower fall, increase the duration in Motion. Falling weather also keeps its direction as a finish. Set Speed or Movement to zero to hold a still.

Generated scenes run forward without a crossfade. Local videos use a short overlap between the end and beginning of the trimmed clip. Reverse video changes the direction of the entire clip.

## Download the desktop app

The [1.8.0 preview release](https://github.com/holyspider/sanctuary-motion/releases/tag/preview-v1.8.0) offers direct downloads without a GitHub account.

| Computer | Version 1.8.0 preview |
| --- | --- |
| Windows x64 | [Windows Setup (.exe)](https://github.com/holyspider/sanctuary-motion/releases/download/preview-v1.8.0/Sanctuary-Motion-1.8.0-Windows-Setup.exe) |
| Mac with Apple silicon (M-series) | [Mac Apple silicon (.dmg)](https://github.com/holyspider/sanctuary-motion/releases/download/preview-v1.8.0/Sanctuary-Motion-1.8.0-mac-arm64.dmg) |
| Mac with Intel processor | [Mac Intel (.dmg)](https://github.com/holyspider/sanctuary-motion/releases/download/preview-v1.8.0/Sanctuary-Motion-1.8.0-mac-x64.dmg) |

The Windows test installer is unsigned and both macOS 13+ test builds are ad hoc signed and not Apple-notarized. Your computer may block installation. Preview builds don't automatically install updates. For the browser option, follow the instructions below.

[Verify installer SHA-256 checksums](https://github.com/holyspider/sanctuary-motion/releases/download/preview-v1.8.0/SHA256SUMS.txt) · [Previous 1.7.0 preview](https://github.com/holyspider/sanctuary-motion/releases/tag/preview-v1.7.0)

## Start in the browser

Extract the project and open **assets/index.html** in a recent desktop browser. No installation or sign-in is required. The desktop build instructions are below.

## What's new in 1.3

The Weather collection adds Rainy Window, Winter Pines, Valley Fog, Rain on the Lake, Sunlit Clouds and Mountain Storm. That version included 197 generated backgrounds and one local video option. In Design, turn off **Enhanced lighting & detail** to use the older rendering across the existing collections.

### Desktop update notices

Install an updater-enabled desktop build manually once. Packaged preview builds check the public GitHub repository at startup and every six hours. **Updates → Check for Updates** checks immediately. Automatic notices wait for the studio to be in focus and out of fullscreen, with no export running. Dismissing a version silences its automatic prompt for this session.

Preview builds link to stable GitHub releases or newer successful main-branch desktop previews with an unexpired installer for your platform. GitHub may require sign-in for preview downloads. They never launch an installer. Browser-only sessions have no updater. Signed builds retain the verified release channel and require confirmation before installation.

For a new preview, bump the package and lockfile versions, workflow run name, and workflow PREVIEW_VERSION together. The build keeps the per-platform artifacts for in-app preview notices and publishes direct downloads as a separate prerelease. For a stable release, use a version tag such as `v1.4.0`. GitHub checks send normal network request metadata to GitHub. No footage, artwork or settings are sent.

## Radiance collection

Choose **Radiance** in the library to see **Prism Tide**, **Ink Splash**, **City Bokeh**, **Coral Summit**, **Glass Choir**, **Wild Blossom**, **Solar Crown**, and **Polar Veil**. Each design has its own controls. 

- Use the heart next to the preview to save a favorite on this device. Choose **Favorites** in the library to see your collection.
- Search names and descriptions within a category. Press **/** outside a control to search or **Space** to play and pause.
- Drag the timeline to pause on a frame, then use **Export → Save PNG still**.
- Try the eight quick palettes below the desktop preview or open **Color → Color grading**. **Restore colors** returns to the original design colors.
- Turn on sample lyrics to check contrast. Only a title added in **Layers** is included in exports.

## Explore the library

Open **Worship Collection** to find 12 original designs, including **Rose Window**, **Silk Canopy**, **Living Pigment**, **Goldleaf Relief**, and **Quiet Psalm**. They were drawn in code from scratch. None of the footage, images, or packs from Church Motion Graphics, Motion Worship, or Sunday Screens are distributed here.

Adjust the colors and the controls for the current look, then try **Texture Lab** to add a grain, paint, or signal texture. In **Export**, choose the **4K UHD** size for a 16:9 projector or stream. Codec and speed depend on the computer; use 1440p or 1080p if 4K encoding is not supported. 

## Run or package a test build

Use Node.js 22.12 or later. From this folder:

```sh
npm ci
npm start
npm run test:desktop
node --test checks/looks.test.cjs checks/motion.test.cjs checks/video-frames.test.cjs
```

Run `npm run package:mac` on a Mac or `npm run package:win` on Windows to create an unsigned test build in `test-build/`. This build is for local QA, not public distribution. It can notify you about GitHub downloads. It cannot install updates itself.

## Set up public updates

1. The public downloads repository is [holyspider/sanctuary-motion](https://github.com/holyspider/sanctuary-motion). This repository contains the source. Keep all signing keys and credentials private. App users do not need GitHub accounts.
2. Build on each target OS. Set `SANCTUARY_RELEASE=1`. The official destination is `holyspider/sanctuary-motion`; only set `SANCTUARY_RELEASE_REPO=owner/repo` when you intentionally build against a separate test feed. On Mac, use the existing Developer ID Application identity for team `897GMELW8R`, set `CSC_NAME`, and use a supported electron-builder notarization credential path. On Windows, set up a trusted Authenticode signing certificate or supported signing service, and set `SANCTUARY_WINDOWS_PUBLISHER` to the full subject of the signing certificate. Do not put credentials in the app or release repo.
3. Run `npm run package:mac` for Apple silicon macOS 13+ or `npm run package:win` for Windows x64. These commands save artifacts into `release/`; they do **not** upload anything. Verify the application signer, the macOS notarization ticket, and every updater manifest before publishing. Use a separate test feed to check an actual upgrade to a higher version on each supported operating system.
4. Create a GitHub Release whose tag matches the app version (for example `v1.3.1`). Add the Mac DMG, Mac ZIP and `latest-mac.yml`; add the Windows Setup EXE and `latest.yml`; include matching blockmaps if the build generated them. Publish only the signed builds that passed their checks. Keep asset names exactly as referenced by the manifests. A GitHub draft release is not an update feed.
5. Existing 1.0.x installations need one manual upgrade. After that, the **Updates** menu can check, download, and install a newer release. Checking can happen in the background, but downloading needs a click and restarting always needs confirmation. On Windows, the old Sunday Motion installer may appear separately in Installed apps; remove it only after verifying the new install and your settings.

[Create a GitHub repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository) · [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) · [Electron Builder updates](https://www.electron.build/docs/features/auto-update/)
