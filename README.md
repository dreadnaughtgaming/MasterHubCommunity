# MasterHUB Community

Version **0.3.6** (Main), for Cooler Master MasterHUB **1.0.0.113** on Windows.

Community repairs, custom add-ons and a partial Stream Deck plugin host. This project contains community source and a patch builder, not Cooler Master's application archive, drivers. The catalog includes separately licensed open-source plugins. It is not affiliated with Cooler Master or Elgato.

## Install

1. Install Python 3.10+ if needed.
2. Download the source-installer ZIP from a GitHub release and extract it. Do not use GitHub's generic Source code download.
3. Fully exit MasterHUB and MHDaemon.
4. Right-click Apply.cmd → Run as administrator, using your normal Windows account.
5. Start MasterHUB. Click **Community**, bottom left.

Main 0.3.1 and older need this one-time installer upgrade for channel switching. Existing Beta 0.4.0-test.1 installations already have the required bootstrap and can update automatically.

The installer accepts the supported vendor archive and recognized community installations with their original backup. Unknown versions are rejected. For another install location: `.\Install.ps1 -InstallPath 'D:\Apps\MasterHUB'`. Installation seeds only the account running the installer. Restore.cmd restores the original vendor application and preserves community data and profiles.

## Community menu

- **Add-ons**: Installed and Browse views for native and Stream Deck plugins; enable, disable, settings, actions and uninstall.
- **Updates**: installed version, Main/Beta selector, last check and Check now.

Panels can still be moved and resized independently so you can drag actions onto empty keys.

## Updates and channels

Choose **Community → Updates → Main or Beta**. Main selects the latest stable GitHub release. Beta selects the latest numbered `-test.N` prerelease from the existing test branch. Returning to Main can intentionally install a lower version. Your settings, accounts and profiles remain outside the version folders.

Checks run 35 seconds after startup and every six hours while the app runs. A channel switch checks immediately. Check now is limited to once per minute. The Updates panel refreshes displayed status every five seconds while open; this does not query GitHub.

Verified downloads activate only after fully exiting and reopening MasterHUB, including after a PC reboot. Closing to tray is insufficient. No forced restarts. At most two installed community versions are kept: current + pending, then current + previous until 20 seconds of healthy renderer startup. Confirmation deletes the previous version; an unconfirmed activation rolls back on next launch.

The separate **MasterHUB Community updates** tray menu also offers channel switching. Old bootstrap-2 installations may label Beta as Test; they mean the same channel.

The source stays fixed to dreadnaughtgaming/MasterHubCommunity. Ed25519 signatures and SHA-256 hashes verify updates. No source-URL setting is exposed. Full community bundles are downloaded, not binary deltas or vendor software. Network failures preserve the current version. Bootstrap or vendor-hook changes require an installer; source-module changes update automatically.

## Other features

Persistent horizontal/vertical layout choice, profile saving repairs, connection retries and encrypted account storage remain included. Choose orientation once to save it per base. Third-party add-ons execute desktop code and are not sandboxed. Stream Deck compatibility is partial; see [STREAMDECK.md](STREAMDECK.md) and [ADDON-API.md](ADDON-API.md).

See [UPDATING.md](UPDATING.md) for publishing and [TEST-RESULTS.md](TEST-RESULTS.md) for verification limits.

## License

Community source is MIT. Bundled Tiebe/elgato-decrypter retains its MIT notice in src/streamdeck/decrypter/LICENSE. Vendor software and imported plugins retain their own terms. Do not redistribute the vendor app.asar without permission.


## Slider audio and update notifications (0.3.3)

Community → Slider audio provides persistent executable-name targets and separate Windows volume / hardware-position readings. Reselect applications once after updating from old PID-only assignments. Closed apps remain assigned and reconnect when their audio sessions appear. Startup driver reads are unverified; valid live reports apply the positions of all five audio sliders. If startup sends no live report, move any slider slightly.

Future downloaded updates show a Windows notification and a dismissible in-app banner, once per version per application session. Click View update for details. Windows may suppress desktop notifications; the in-app banner remains available. Activation happens only on full restart. Existing six-hour checks continue; local notification-status polling does not contact GitHub.

## Add-on browser

Open **Community → Add-ons → Browse** to install packages from our fixed GitHub catalog. Installations stay disabled until enabled under Installed. Open Actions to create an action and drag it onto a button. Disable before uninstalling; settings and button assignments are retained for reinstall.

The catalog includes Community examples, Analog Clock, classic Elgato Counter, Hello World, Lights Out, Product Viewer and Cat Keys. Compatibility labels describe the tests completed; promoting the manager to Main does not certify third-party plugins on hardware. Classic Counter needs no extra runtime; the four modern samples require Node.js 20. See [catalog setup](catalog/README.md) and [compatibility results](PLUGIN-COMPATIBILITY.md).

Main reads `main/catalog`; Beta reads `test/catalog`. Catalog changes appear after refresh (up to one minute cached) without an application update. Experimental video remains Beta-only.

## Windows slider audio controller

Sliders use one persistent background worker calling Windows Core Audio, instead of starting NirCmd for every movement. Assignments retain executable names and resolve the current sessions across active playback devices. The app list refreshes every five seconds; closed apps remain assigned until their audio session returns. Multiple instances/devices with the same executable share the slider. System volume controls the default playback device. Mute is preserved. Windows PowerShell 5.1 and .NET Framework are used; no separate Node.js install is required for this controller.

Open Community → Slider audio for the selected target, Windows volume, last hardware position and errors. A running application only becomes available when it creates an audio session. Exclusive-mode audio is not controlled by session volume. Startup driver readings remain unverified and do not change volume until a live slider report.

## One notification-area icon

Right-click the original MasterHUB tray icon for Open, Exit and a **Community updates** submenu containing Main/Beta selection, update checks and version status. The separate community updater icon is removed after both menus are available. If the original tray is unavailable, the updater icon remains as a fallback. Existing bootstrap-2 clients receive this through the normal update; no installer upgrade is needed.
