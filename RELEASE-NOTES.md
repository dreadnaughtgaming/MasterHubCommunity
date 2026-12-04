# 0.3.6 — one MasterHUB tray icon

- Merge Community update controls into the original MasterHUB tray menu.
- Preserve the original Open and Exit actions; keep Main/Beta selection, update checks and status under Community updates.
- Remove the duplicate updater icon only after the combined menu is installed successfully.
- Refresh update status when the tray menu opens and keep a fallback icon if the vendor tray is unavailable.

Existing installations update normally, then fully exit and reopen MasterHUB. No bootstrap reinstall required. Automated tests cover startup order, menu actions, refresh, fallback and shutdown; actual Windows menu appearance remains to be confirmed.

# 0.3.5 — direct Windows slider audio

- Replace per-movement NirCmd launches with one hidden persistent Core Audio worker.
- Resolve saved executable names to current audio sessions across all active playback devices; handle multiple processes and restarted sessions.
- Reuse the worker for application discovery instead of repeatedly launching the vendor helper.
- Coalesce rapid movements and only mark commands successful when Windows reports matching sessions. Show worker errors in Slider audio.
- Preserve mute, existing targets and conservative startup-position handling.

Verified on the connected Windows laptop: Chrome sessions on two endpoints changed together, each change read back successfully, and original volumes restored. Repeated changes used the same worker PID. Physical slider movement and cursor feedback still require user confirmation after updating. Existing clients can update normally; fully exit and reopen MasterHUB to activate.

# 0.3.4 — add-on manager and catalog on Main

- Promote Beta's unified Add-ons manager: Installed/Browse views, search, versions and status.
- Enable/disable native and Stream Deck plugins; open action/settings editors, restart Stream Deck plugins, and uninstall disabled plugins while keeping settings and button instances.
- Download verified packages from the fixed Main GitHub catalog. Checks include size, SHA-256, identity, manifest and safe file paths; installs are atomic and initially disabled.
- Include Community examples, Analog Clock and five additional official Elgato sample packages. Preserve upstream licenses and partial/untested compatibility labels. Classic Counter needs no extra runtime; Hello World, Lights Out, Product Viewer and Cat Keys require Node.js 20.
- Support plugins whose UUID comes from their .sdPlugin folder name.
- Preserve slider application persistence, update notifications and Main/Beta switching.

Existing bootstrap-2 clients update normally. Choose Main in Community → Updates if currently on Beta, then fully exit and reopen MasterHUB after the update is ready. Main's catalog uses main/catalog, independent of Beta's test/catalog.

Experimental video remains Beta-only. Plugin updates remain manual. Physical hardware and Windows compatibility for the new third-party candidates remain unverified; see PLUGIN-COMPATIBILITY.md. Native add-ons must clean up their own resources through their disposal hook.

# 0.3.3 — persistent slider audio and update notifications

- Promotes the slider audio fix from Beta 0.4.0-test.3 to Main.
- Application targets are saved by executable name and retained while the app is closed, including across PID changes and reboot. Select existing targets once again after updating; legacy PID-only settings cannot be safely identified.
- Community → Slider audio shows Windows volume separately from physical slider reports. Valid live reports synchronize all five sliders. Driver startup queries remain unverified and never automatically change audio; move a slider slightly if no live report arrives after boot.
- Future downloaded updates show a Windows notification and an in-app banner, once per version per application session. The banner can be dismissed. View update opens Community Updates; clicking the Windows notification brings MasterHUB forward and opens Updates.
- Notifications tell users to fully exit and reopen MasterHUB. There is no forced restart. Windows notification settings may suppress the desktop notification; the in-app banner remains available.
- Checks remain 35 seconds after startup and every six hours. Notification status is read locally every 15 seconds, with no additional GitHub requests.

Existing Main 0.3.2 and bootstrap-2 Beta users can update normally. Beta users can select Main to receive this release. Main 0.3.1 or older still require a one-time installer upgrade. Video remains Beta-only.

89 automated tests passed locally. Windows appearance and physical slider behavior still need hardware verification. Notification support starts after installing this version; older clients cannot announce this update with the new notification feature.
