# 0.4.0-test.7 — closable Community windows and more add-ons

- Add an accessible top-right × to every shared Community window, visible while scrolling. Closing runs panel cleanup; the video window stops playback before closing.
- Allow action windows to reopen normally after closing.
- Add official Elgato CPU Monitor 1.2 to Browse: original MIT-licensed release, Windows executable included, no Node runtime required. Windows execution and device rendering remain untested.
- Add Community OBS Scene Tools: next scene, previous scene and show current scene, using the existing OBS connection. Requires OBS, not Streamlabs; does not provide live button text or images. Automated API tests pass; live OBS/device testing remains pending.
- Record the user's confirmation that the 0.3.6 fixes work; those reported issues are completed.

Beta only. Main stays at 0.3.6. Update on the Beta channel, fully exit and reopen MasterHUB, then open Add-ons → Browse. New plugin installations remain disabled until enabled.

# 0.4.0-test.6 — one MasterHUB tray icon

- Merge Community update controls into the original MasterHUB tray menu.
- Preserve the original Open and Exit actions; keep Main/Beta selection, update checks and status under Community updates.
- Remove the duplicate updater icon only after the combined menu is installed successfully.
- Refresh update status when the tray menu opens and keep a fallback icon if the vendor tray is unavailable.

Existing installations update normally, then fully exit and reopen MasterHUB. No bootstrap reinstall required. Automated tests cover startup order, menu actions, refresh, fallback and shutdown; actual Windows menu appearance remains to be confirmed.

# 0.4.0-test.5 — direct Windows slider audio

- Replace per-movement NirCmd launches with one hidden persistent Core Audio worker.
- Resolve saved executable names to current audio sessions across all active playback devices; handle multiple processes and restarted sessions.
- Reuse the worker for application discovery instead of repeatedly launching the vendor helper.
- Coalesce rapid movements and only mark commands successful when Windows reports matching sessions. Show worker errors in Slider audio.
- Preserve mute, existing targets and conservative startup-position handling.

Verified on the connected Windows laptop: Chrome sessions on two endpoints changed together, each change read back successfully, and original volumes restored. Repeated changes used the same worker PID. Physical slider movement and cursor feedback still require user confirmation after updating. Existing clients can update normally; fully exit and reopen MasterHUB to activate.

# 0.4.0-test.4 — add-on manager and GitHub catalog

- One Add-ons window with Installed and Browse views, search, versions and status.
- Enable/disable native and Stream Deck add-ons; open action/settings editors, restart Stream Deck plugins and uninstall disabled plugins while retaining settings and button instances.
- Install catalog packages from the fixed GitHub source. Downloads verify size, SHA-256, identity, manifest and safe file paths before atomic installation. New installs stay disabled until enabled by the user.
- First packages: native example, Stream Deck counter and MIT-licensed Elgato Analog Clock (upstream source version 2.0.0). Clock hardware compatibility is unverified. TeamSpeak is an official-source link only, with an archived-project notice.
- Support Stream Deck plugins whose ID comes from the .sdPlugin folder name rather than a manifest UUID.
- Include Main's desktop and in-app update-ready notifications.

Beta only; Main remains 0.3.3. Existing bootstrap-2 clients can update normally. Plugin updates are manual for now. Native add-ons must cooperate with disposal to stop their own timers/resources. Automated tests run on Linux; Windows hardware and visual behavior still need user testing.

# 0.4.0-test.3 — persistent slider audio targets

- Slider application choices now save executable names instead of relying on process IDs. Multiple instances of the same executable share the target.
- Missing applications remain assigned and reconnect when an audio session appears. They never automatically become System volume.
- Select existing slider targets once again after updating: old profiles only stored PIDs, which cannot identify the original app after reboot.
- Use **Community → Slider audio** or the normal slider settings to choose targets. The slider must have its Windows volume-control function assigned.
- Slider audio shows Windows volume separately from the last hardware-reported position.
- A valid live hardware report synchronizes all five assigned sliders. Driver startup queries are displayed as unverified; they do not automatically change volume because the vendor IPC discards error codes and may return zero-filled or cached data.
- If a slider moved while the PC was off is not reported at startup, move any slider slightly to obtain a live five-position report.

This is a Beta-only change. Existing bootstrap-2 clients can update normally; no installer upgrade is required. Main was 0.3.2 at that release. Tests run on Linux with simulated driver reports; actual Windows hardware behavior needs verification.
