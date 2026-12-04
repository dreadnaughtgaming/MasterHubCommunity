# 0.3.3 verification

89 Node tests passed with the vendor WebSocket module available; no failures or skips. CI skips that one vendor integration test because vendor files are not redistributed.

Includes persistent slider identity, PID reuse, offline and returning apps, live versus unverified positions, profile-change cancellation, disconnect handling, existing updater rollback and two-slot retention. Notification tests cover per-version deduplication, cancellation, stopped requests, service errors, sender validation, notification click handling, and unsupported desktop notifications.

Stable source contains no video modules. No bootstrap or vendor-hook changes are needed for existing bootstrap-2 clients. Real Windows notification appearance, Vue settings integration and hardware startup readings remain unverified here.
