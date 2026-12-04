# 0.4.0-test.3 verification

96 Node tests passed with the vendor WebSocket module available; no failures or skips. GitHub CI skips the one vendor WebSocket integration test because vendor files are not redistributed.

New slider tests cover persistent executable identities, PID reuse after reboot, missing apps and returning sessions, all-five-slider synchronization, unverified startup reads, legacy PID bindings, profile changes during queued commands, settings watcher replacement, unrelated controls, disconnect cleanup and malformed packets.

The supported original 1.0.0.113 archive reconstructed successfully: 4,927 entries unchanged, two vendor files modified, five bootstrap files added. The new fix uses existing runtime integration and needs no additional vendor patch or bootstrap upgrade.

Inspected vendor behavior:
- Slider rows contain volumeControlProcessId; the settings watcher resets missing IDs to zero (System).
- Windows audio commands use nircmd with /PID; the same helper supports persistent executable names.
- Get_Slider_Value_CM_M0 returns five bytes, but its IPC wrapper drops the native result code. Zero-filled replies therefore cannot prove five physical zero positions.
- replyM005SIoStatus supplies a result code and five values at data offsets 2–6. Only valid live reports authorize automatic audio synchronization in this fix.

Not verified: actual Windows volume changes, the Vue settings override in the live application, physical slider startup freshness, or the panel appearance on hardware. Old PID-only assignments require reselecting once; no attempt is made to guess application identity from a potentially reused PID.

## Beta 0.4.0-test.4 — add-on manager

109/109 automated tests passed on Linux with the vendor WebSocket library available. Coverage includes catalog checksums/manifests, traversal and Windows-path rejection, failed-install cleanup, folder-derived UUID/import, real Analog Clock registration, manager install/disable/uninstall/settings retention, listener cleanup, and stable update notifications. Vendor archive patch build succeeded (4,927 entries unchanged).

Actual Windows device rendering, drag-and-drop and third-party property inspector behavior require hardware testing. Analog Clock remains untested in the catalog for that reason.

## Persistent Windows audio worker

117/117 automated tests passed with vendor WebSocket support available. Added worker reuse, fragmented replies, errors/timeouts, restart backoff, rapid slider coalescing, unmatched-session retries and same-PID session replacement coverage.

On the connected Windows laptop, the real C# Core Audio implementation enumerated sessions across active playback devices. The actual Node client and persistent PowerShell worker changed both Chrome endpoint sessions through three settings, verified every readback, and retained the same worker PID throughout. Original volume was restored in finally. This verifies the worker and Windows volume changes; physical slider interaction and cursor behavior after the app update still require user confirmation.

## Beta 0.4.0-test.7 — 4 December 2026

The user confirms the 0.3.6 fixes work. The reported audio-slider and duplicate-tray issues are marked completed based on that confirmation; this is not exhaustive hardware certification.

128/128 Node tests passed with the vendor WebSocket module available. New tests cover accessible sticky close buttons, existing removal cleanup, async video-style cleanup, avoiding drag on close, OBS scene actions, disposal during pending requests, and connection errors. Catalog tests validate all packages and disabled-by-default installation.

CPU Monitor 1.2 is the unmodified official archive plus upstream MIT license. Package structure and hashes pass; Windows execution and device rendering are untested. Community OBS Scene Tools passes automated API tests; live OBS and hardware behavior are untested. Visual appearance of the new close button still needs user confirmation. Main remains 0.3.6.
