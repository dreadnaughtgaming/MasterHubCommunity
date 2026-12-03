# 0.4.0-test.3 — persistent slider audio targets

- Slider application choices now save executable names instead of relying on process IDs. Multiple instances of the same executable share the target.
- Missing applications remain assigned and reconnect when an audio session appears. They never automatically become System volume.
- Select existing slider targets once again after updating: old profiles only stored PIDs, which cannot identify the original app after reboot.
- Use **Community → Slider audio** or the normal slider settings to choose targets. The slider must have its Windows volume-control function assigned.
- Slider audio shows Windows volume separately from the last hardware-reported position.
- A valid live hardware report synchronizes all five assigned sliders. Driver startup queries are displayed as unverified; they do not automatically change volume because the vendor IPC discards error codes and may return zero-filled or cached data.
- If a slider moved while the PC was off is not reported at startup, move any slider slightly to obtain a live five-position report.

This is a Beta-only change. Existing bootstrap-2 clients can update normally; no installer upgrade is required. Main stays at 0.3.2. Tests run on Linux with simulated driver reports; actual Windows hardware behavior needs verification.
