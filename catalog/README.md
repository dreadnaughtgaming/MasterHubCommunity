# Community add-on catalog

The Beta client reads `https://raw.githubusercontent.com/dreadnaughtgaming/MasterHubCommunity/test/catalog/index.json`. The source is fixed in the client. Catalog responses are cached for 60 seconds; Refresh catalog fetches again after that interval. Catalog changes do not require a new client release.

## Publishing a package

1. Review the source and redistribution license; include its LICENSE. Do not copy closed-source or paid plugins without permission.
2. Create a JSON bundle with schema 1, kind (`native` or `streamdeck`), id, version and a `files` object mapping relative paths to base64 bytes. See existing packages. Maximum decoded size is 8 MiB / 1000 files.
3. Add an index entry with name, description, version, compatibility (`tested`, `partial`, `untested`), notes and HTTPS source. Set package to `packages/name-version.json`, bytes to the exact file length and sha256 to that file's SHA-256. Never change a published package in place; use a new version/path.
4. Run `node --test tests/catalog.test.cjs` and commit the package and index together on test.

External entries omit package, bytes and sha256 and link to the official source only. The directory streamdeck-plugins.com is a discovery source, not a blanket redistribution permission or compatibility guarantee.

Packages are obtained via HTTPS from this repository and checked against the index hash. The catalog itself is not separately signed; trust includes maintainers of the test branch. Add-ons execute code with application privileges. Package checks prevent malformed installs, not malicious plugin behavior.

## First candidates

- Native example and Stream Deck counter: project examples covered by automated API/protocol tests, not physical hardware certification.
- Elgato Analog Clock: unmodified files from elgatosf/streamdeck-analogclock `Sources/com.elgato.analogclock.sdPlugin`, upstream source manifest version 2.0.0, MIT license included. Folder-derived UUID and host registration tested; actual rendering/settings on MasterHUB remain unverified.
- TeamSpeak integration: archived upstream, source link only; not packaged or tested.

## Lifecycle

Installation stays disabled. Enable from Installed; Actions opens the editor to create/assign buttons. Disable stops managed Stream Deck processes/windows. Native disable calls the add-on disposal hook and removes registered actions/listeners; arbitrary native resources require a correct disposal hook.

Uninstall moves files into a local uninstalled folder, retaining settings and button instances. Reinstall uses that saved state. Backups are retained for manual recovery and may accumulate; remove them manually when no longer needed. No automatic plugin updates or in-place upgrades in this version. App Main/Beta updates remain separate from this catalog.
