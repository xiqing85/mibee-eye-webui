# JS unit tests

`node:test` unit tests for the zero-build frontend.

The modules are browser ES modules; the harness only installs the few
globals they touch at import time (`localStorage`) so pure logic can run
under `node --test` without a DOM. Anything that needs `document`/`window`
is covered by the Playwright walkthrough instead (`tools/ux_visual_check.py`).

Run with `make test-js`.
