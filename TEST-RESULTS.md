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
