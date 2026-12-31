# Changes

## 0.2.1

- `cdp` asks for no access to the console and the terminal.

## 0.2.0

- Blood 0.0.29.
- Chromium keeps its sandbox by default. New `Options.no_sandbox` (and `Config.no_sandbox`,
  `BROWSER_MCP_NO_SANDBOX=1`) turns it off; 0.1.0 always passed `--no-sandbox`.
- macOS works: without `xvfb-run` a window opens on the current desktop.
- `browsermcp` answers 403 when `Host` or `Origin` is not loopback.
- `find_chrome` follows symbolic links, so the `google-chrome` of the Debian package is found.
- `launch` skips Google Chrome's first-run dialog, which kept windowed launches from starting.
- `launch` says when the browser exited early instead of reporting a timeout.
- `BrowserState.new` takes a `Config`.

## 0.1.0

- First public export from `blood/pkg`: `cdp`, `browsermcp`.
