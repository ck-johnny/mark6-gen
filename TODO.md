# Offline support TODO

See [MK3 in the regression guide](DEVELOPMENT.md#regression-checks) and the [service worker](service-worker.js).

- [x] **Preserve other apps’ caches during activation.** Fixed on 2026-12-23. Activation used to delete every other cache on the shared origin. It now removes only this app's obsolete versions. [Regression test](tests/worker.test.mjs)
