# mark6-gen regression guide

## Scope and ownership

The [usage guide](README.md) covers the [Node entry point](bin/mark6-gen.js) and [static generator](index.html). Check both independently when validation, defaults, sorting or presentation changes.

## Regression checks

Use [the change workflow](AGENTS.md) before editing. Start with the affected IDs and trace adjacent consumers. These scenarios cover priority risks. Follow the linked requirements for the full behavior.

| ID | Behavior to preserve | Regression check | Evidence |
| --- | --- | --- | --- |
| MK1 | Number mode defaults to seven distinct sorted numbers in 1–49. | Check no argument, the numeric alias and the full 49-number boundary. Reject zero, fractional and out-of-range counts. | [CLI regression tests](tests/cli.test.mjs) |
| MK2 | Each generated set contains six distinct numbers. Multiple sets remain separate. | Request two sets and verify ranges and sorting within each. Check the CLI count cap and readable three-column rows. | [CLI](bin/mark6-gen.js) and [tests](tests/cli.test.mjs) |
| MK3 | The web layout can switch from three columns to wrapping without losing the draw. | Switch layout and theme, then load the explanation page offline. Check an update with a synthetic sibling cache. | [Web UI](index.html), [offline shell](service-worker.js) and [worker test](tests/worker.test.mjs) |

## Verification

See the [offline support record](TODO.md).

MK3 on 2026-12-23, working tree based on `b71ce7e`: the worker test, three CLI tests and the typecheck passed. In headless Chromium on one loopback origin shared with german2b1 and pdf-book-reader, a fresh install and an update from the previous worker kept sibling caches and their contents. The draw and explanation pages then opened with the server stopped. The previous worker failed the same sibling check. The deployed site, other browsers and the layout and theme switches were not checked.

Source baseline at `d1d1df3`. Three Node CLI tests passed. The browser and installed PWA were unverified at that point. Record subsequent results by ID with revision, environment, commands, observed outcomes and remaining gaps. Recheck affected behavior after changes.

Run `node --test tests/cli.test.mjs tests/worker.test.mjs` and the documented typecheck. Exercise the actual CLI and installed web app. Assert output properties independently of the random values.

## Decisions

Keep counts and layout defaults in the usage guide. Other apps share the `ck-johnny.github.io` origin, so activation deletes only obsolete caches named `mark6-gen-v<version>`. Keep that naming when bumping the version. Keep IDs stable. Explain intentional changes, replacements and compatibility effects with the affected requirement.
