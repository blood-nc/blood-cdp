# blood-cdp

A Chrome DevTools Protocol (CDP) client that launches and drives a real Chromium process in
pure Blood, and a small Model Context Protocol (MCP) server on top of it.

| Package | What |
|---|---|
| `pkg/cdp` | Launches Chromium (windowed or headless), connects to the browser-level DevTools WebSocket, drives pages through flattened target sessions: navigation, evaluation, title/url/content, screenshots, input (click, type, keys), events, network capture |
| `pkg/browsermcp` | Stateless Streamable-HTTP MCP server (`POST /mcp`, `GET /health`) exposing `navigate`, `evaluate`, `screenshot`, `get_text`, `get_html`, `click`, `type_text`, `viewport` over one Chromium page |

Dependencies: `http`, `tls`, `mcp`, `jsonrpc` (Blood's own packages, fetched at `v0.0.29`).

## Requirement: Blood 0.0.29 (pre-alpha)

Tested with `blood 0.0.29` on Linux x86-64 and macOS arm64 with Google Chrome. The browser tests
and the examples need a Chromium-family browser. A window opens on a virtual display when
`/usr/bin/xvfb-run` exists and on the current desktop otherwise.

## Install

```sh
blood pkg add github:blood-nc/blood-cdp@v0.2.1 --path=pkg/cdp
```

`blood pkg add` prints the access the package needs (processes, files, network) and
edits nothing; add the printed lines to your manifest and run `blood pkg lock`.

A community package; not affiliated with the Blood project.

Use `--path=pkg/browsermcp` for the MCP server.

## Example

`examples/cdp/screenshot.blood` opens a page and writes a PNG:

```sh
cd examples/cdp
blood build cdp_example.main -o ./shot
CHROME=/path/to/chrome ./shot            # or ./shot <url>
```

`examples/browsermcp/serve.blood` serves the MCP tools on `127.0.0.1:8791` (or the first
argument); `BROWSER_MCP_PORT` sets it, `BROWSER_MCP_HEADLESS=1` runs Chromium headless,
`BROWSER_MCP_NO_SANDBOX=1` without its sandbox:

```sh
cd examples/browsermcp
blood build browsermcp_example.main -o ./serve
./serve 8791
curl -s http://127.0.0.1:8791/health
```

Examples are compiled in the test run; the MCP example is not started by the tests against a
browser outside `browsermcp_tests.blood`.

## Security

- Chromium keeps its sandbox by default. Chrome refuses to start with it as root (most
  containers), and Ubuntu 23.10+ blocks it for browsers without an AppArmor profile (Google's
  own package has one). There set `Options.no_sandbox` or `BROWSER_MCP_NO_SANDBOX=1`, and only
  for pages you trust.
- `browsermcp` listens on 127.0.0.1 and answers 403 when `Host` or `Origin` is not loopback, so
  a web page cannot drive it. It has no authentication: any local process can.
- The tools can open any URL, `file://` included, and run any JavaScript.

## What it is NOT

- One browser, one page per `cdp.Browser`; commands are synchronous (one request in flight,
  events accumulate in a per-session queue of 256).
- No request interception, downloads, cookies/storage helpers, multi-page input, or HTTP/2
  CDP transport.
- `browsermcp`: one logical MCP session for the server lifetime, no per-client session id, no
  authentication (binds loopback only), no SSE streaming, no resources/prompts; screenshots
  are written to a file and only the path is returned.
- Not verified: Windows, Chromium forks, IPv6 DevTools endpoints.

## How it was checked

- `pkg/cdp/cdp_tests.blood`: 12 tests that launch a real Chromium (windowed and headless)
  against a small local `http.serve` site: evaluate, navigation, title/url/content/viewport/
  screenshot, exceptions, events queuing and `wait_event`, raw `call`, network response
  headers/status/body, click/type/keys, navigation timeout, `Error.Closed` on a killed
  browser, options (`user_data_dir`, `window_size`, `locale`, `enable_runtime`), bounded event
  queue, `find_chrome` order, and orphan prevention after SIGKILL of the launcher (no Chrome
  or Xvfb process, stale profile cleanup).
- `pkg/browsermcp/browsermcp_tests.blood`: 4 tests; 3 run without a browser (initialize,
  tools/list, argument errors, truncation, loopback checks) and the live one runs the full HTTP server against
  the bundled `site/` pages with real Chromium.
- Tests need `CHROME` or a Chromium binary on `PATH`; without one they skip themselves with
  a message (`skipped=` in the test output).

## Known differences

- CDP is a large protocol; this client covers the `pub fn`s of `pkg/cdp/lib.blood` and passes
  everything else through `cdp.call`.
- `browsermcp`'s tool texts are its own (listed by `tools/list`);
  it does not claim compatibility with any other browser MCP server.

## Layout

```
pkg/cdp          CDP client: launch, pages, commands, events, network, input
pkg/browsermcp   MCP server over Streamable HTTP on top of cdp; site/ test pages
examples/cdp, examples/browsermcp   example members
workspace.blood  workspace of the packages
```

## License

MIT, see `LICENSE`.
