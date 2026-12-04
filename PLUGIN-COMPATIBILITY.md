# Elgato compatibility check — 4 December 2026

Host: Beta 0.4.0-test.4 (`798b8407dd605bc36e998675bd62b9884a494d4b`).

These are software-host checks, not certification on a physical MasterHUB. No application changes were needed for the five tested paths. The five exercised plugins are now offered in the Beta catalog with partial-compatibility labels. Windows and hardware checks remain pending.

| Plugin | Version tested | Result | What was exercised / remaining limitation |
| --- | --- | --- | --- |
| [Elgato Counter (original HTML)](https://github.com/elgatosf/streamdeck-counter) | 1.4.1 | Pass, simulated browser transport | Registration, three button presses, title/count updates, saved settings and long-press reset. Not the newer Node-based Counter. |
| [Hello World](https://github.com/elgatosf/streamdeck-plugin-samples/tree/main/hello-world) | 0.1.0.0 packaged build | Pass, actual Node process | Registration, initial title, German translation after settings change, button event and settings persisted to disk. |
| [Lights Out](https://github.com/elgatosf/streamdeck-plugin-samples/tree/main/lights-out) | 0.1.0.0 packaged build | Pass, actual Node process | Nine manually assigned cells; pressing the center changes exactly the five adjacent cells. Profile installation, full reset/win sequences not tested. Stream Deck profiles are not imported by our host. |
| [Cat Keys](https://github.com/elgatosf/streamdeck-plugin-samples/tree/main/cat-keys) | 0.1.0.0 packaged build | Partial verification | Actual Node process sends initial image and refreshes on press. HTTP response replaced by a fixed PNG: live cataas availability, image rendering and 15-minute refresh not verified. |
| [Product Viewer / Data Sources](https://github.com/elgatosf/streamdeck-plugin-samples/tree/main/data-sources) | 0.1.0.0 packaged build | Pass, actual Node process | Simulated settings panel requests product list; reply arrives, chosen URL saves and button triggers host open-URL callback. Real browser opening and settings-panel rendering not tested. |
| [Layout Previews](https://github.com/elgatosf/streamdeck-plugin-samples/tree/main/layouts) | Source/manifest review | Unsupported by current button host | Encoder-only actions, dial events and Stream Deck+ feedback layouts need a dedicated mapping. |
| [CPU monitor](https://github.com/elgatosf/streamdeck-cpu) | Source manifest 1.4.2 | Plausible; not executed | Uses supported appearance/key/title events, but requires its Windows cpu.exe. Windows CPU sampling and launch need testing. |
| [Memory Game](https://github.com/elgatosf/streamdeck-memorygame) | Source manifest 1.4 | Not verified | Windows executable and supplied Stream Deck profiles. Our host does not import those profiles; setup and gameplay need separate work. |

## Limits and runtime

Node samples ran unchanged from the official packaged ZIPs, in real child processes connected to the existing host through a loopback WebSocket server. Runtime available here was **Node 24.22.3 on Linux**. Their manifests request Node 20; our Windows launcher requires that exact major version. Passing here does not verify launch under Node 20, Electron settings panels, physical rendering or Windows behavior. Counter's original inline JavaScript ran in a VM with a simulated WebSocket and timer, not Electron.

All commands observed in the exercised paths were understood by the host. This does not establish support for other commands, settings paths or plugins. Built-in Elgato actions and commercial Marketplace plugins are not covered.

## Repeating the checks

From the repository root, with Python 3 and Node installed:

```sh
python scripts/compatibility/download.py
# Set MASTERHUB_WS_PATH to an installed ws package directory, or install ws in a separate test environment.
node scripts/compatibility/run.cjs
node scripts/compatibility/counter.cjs
```

Downloads are pinned to upstream commits and every downloaded file is checked against its recorded Git blob SHA before extraction. `plugin-audit/` holds temporary downloads, plugin logs and results. Do not commit that directory. The scripts execute third-party plugin code and are intended as an explicit developer test, not part of normal application startup or the default offline test suite.

Sources: elgatosf/streamdeck-plugin-samples commit `8cc82bad8716c000bacc131285ffcf6805dafff9`; elgatosf/streamdeck-counter commit `0f6cc540bf72f21e2133a30f2d2a9175f4832e92`. Both include MIT licenses. `scripts/compatibility/downloads.json` records exact package file hashes. The recorded JSON results describe the four Node sample paths; the Counter test prints its own assertion result.

## Beta 0.4.0-test.7 catalog additions

CPU Monitor's official **1.2 release** is now packaged with its original Windows executable and upstream MIT license. Structural/package checks pass; it remains **untested** for Windows execution and MasterHUB rendering. The source 1.4.2 assessment above does not certify release 1.2.

Community OBS Scene Tools 1.0.0 is a native add-on, not an Elgato plugin. Automated API tests cover sorted/wrapped scene changes, current-scene notifications, errors and disposal during pending work. Live OBS/device behavior remains unverified.
