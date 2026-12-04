# Community add-on catalog

The Main client reads `https://raw.githubusercontent.com/dreadnaughtgaming/MasterHubCommunity/main/catalog/index.json`. The source is fixed in the client. Catalog responses are cached for 60 seconds; Refresh catalog fetches again after that interval. Catalog changes do not require a new client release.

## Publishing a package

1. Review the source and redistribution license; include its LICENSE. Do not copy closed-source or paid plugins without permission.
2. Create a JSON bundle with schema 1, kind (`native` or `streamdeck`), id, version and a `files` object mapping relative paths to base64 bytes. See existing packages. Maximum decoded size is 8 MiB / 1000 files.
3. Add an index entry with name, description, version, compatibility (`tested`, `partial`, `untested`), notes and HTTPS source. Set package to `packages/name-version.json`, bytes to the exact file length and sha256 to that file's SHA-256. Never change a published package in place; use a new version/path.
4. Run `node --test tests/catalog.test.cjs` and commit the package and index together on main after Beta validation.

External entries omit package, bytes and sha256 and link to the official source only. The directory streamdeck-plugins.com is a discovery source, not a blanket redistribution permission or compatibility guarantee.

Packages are obtained via HTTPS from this repository and checked against the index hash. The catalog itself is not separately signed; trust includes maintainers of the main branch. Add-ons execute code with application privileges. Package checks prevent malformed installs, not malicious plugin behavior.

## First candidates

- Native example and Stream Deck counter: project examples covered by automated API/protocol tests, not physical hardware certification.
- Elgato Analog Clock: unmodified files from elgatosf/streamdeck-analogclock `Sources/com.elgato.analogclock.sdPlugin`, upstream source manifest version 2.0.0, MIT license included. Folder-derived UUID and host registration tested; actual rendering/settings on MasterHUB remain unverified.
- TeamSpeak integration: archived upstream, source link only; not packaged or tested.

## Lifecycle

Installation stays disabled. Enable from Installed; Actions opens the editor to create/assign buttons. Disable stops managed Stream Deck processes/windows. Native disable calls the add-on disposal hook and removes registered actions/listeners; arbitrary native resources require a correct disposal hook.

Uninstall moves files into a local uninstalled folder, retaining settings and button instances. Reinstall uses that saved state. Backups are retained for manual recovery and may accumulate; remove them manually when no longer needed. No automatic plugin updates or in-place upgrades in this version. App Main/Beta updates remain separate from this catalog.

## Expanded catalog — 4 December 2026

Five more official Elgato samples are installable: classic Counter 1.4.1, Hello World 0.1.0.0, Lights Out 0.1.0.0, Product Viewer 0.1.0.0 and Cat Keys 0.1.0.0. All retain their upstream MIT license. All are marked **partial**, with verification limits shown in Browse. See [the detailed compatibility report](../PLUGIN-COMPATIBILITY.md).

On Main 0.3.4 or Beta 0.4.0-test.4, open Community → Add-ons → Browse → Refresh catalog. If the previous result is still cached, wait one minute and refresh again. Install, then enable in Installed and open Actions to create a button action. New installations stay disabled until enabled.

Classic Counter needs no separate runtime: press to count, hold to reset. For the other four plugins, the host requires Node.js **20**. In the Stream Deck action window, use Locate Node.js (optional) to select that version's node.exe if it is not detected. A different major version does not satisfy this launcher requirement.

For Lights Out, create separate Play Piece instances and drag them onto adjacent buttons to build a grid; add a Reset action if wanted. Supplied Stream Deck profiles are included unchanged but are not automatically imported. Reset and full gameplay are not yet verified. For Hello World, Cat Keys and Product Viewer, open the assigned instance's settings panel where available. Cat Keys needs an internet connection; its external image service was not tested live.

The manager and this catalog are promoted to Main in 0.3.4. Beta continues using its own catalog. CPU Monitor, Memory Game and encoder layouts are not included as installable packages.

`provenance.json` records upstream revisions and file hashes. Modern samples are repackaged from the original verified ZIP archives (not working folders that may contain test logs), plus the upstream license. Classic Counter is bundled from its verified source folder and license.
