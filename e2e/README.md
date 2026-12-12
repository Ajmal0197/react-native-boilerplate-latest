# E2E Automation, Profiling & MCP QA Runbook

This directory contains `agent-device` E2E test flows (`.ad`), QA & profiling instructions, and the Excel test tracker for **`RN_Boilerplate_Latest`** (`com.rn_boilerplate_latest.dev`).

---

## 1. Prerequisites (One-Time Machine Setup)

- **Node.js**: `>= 22.12` (see `.nvmrc`)
- **Xcode** (iOS simulator) and/or **Android Studio SDK** (Android emulator)
- **Debug build installed** on the target simulator/emulator with Metro running:
  - Start Metro: `yarn start`
  - Build & install Dev app: `yarn ios` (`RN_Boilerplate_Latest_Dev` scheme) or `yarn android` (`developmentDebug` flavor) — both use bundle/app ID **`com.rn_boilerplate_latest.dev`**
- **`agent-device` + replay plugin**:

```bash
npm install -g agent-device@latest
agent-device plugins add @agent-device/replay
agent-device doctor
```

**Android port forwarding** (run after every emulator restart):

```bash
yarn adb
# runs: adb reverse tcp:9090 tcp:9090 && adb reverse tcp:8081 tcp:8081 && adb reverse tcp:3000 tcp:3000
```

---

## 2. Reactotron v3.9.0+ MCP Setup

Reactotron is configured in [reactotron.config.ts](../reactotron.config.ts), loaded before `src/App` in [index.js](../index.js), and wired into Redux via `reactotron.createEnhancer()` in [src/store/redux/store.ts](../src/store/redux/store.ts) (development runtime only; excluded from Jest and release bundles).

1. Open **Reactotron Desktop (v3.9.0+)** with the app running in `__DEV__`.
2. Click the **MCP** button in the bottom footer and toggle it **on** (green dot).
3. Reactotron listens locally at `http://localhost:4567/mcp`.

### Registered Custom Dev Commands

You can invoke these from Reactotron Desktop or via MCP (`list_custom_commands` / `send_custom_command`):

- `clearSession` — Calls `useAuthStore.getState().logout()` and clears MMKV auth keys
- `toggleTheme` — Cycles `useAppStore` theme mode (`light` → `dark` → `auto`)
- `resetFirstLaunch` — Clears `STORAGE_KEYS.FIRST_LAUNCH_DONE` in MMKV

> **Overlay checks:** `overlay: true` is enabled in `reactotron.config.ts`, so `show_overlay` works via MCP (`uri: null` hides the overlay).

---

## 3. IDE & CLI MCP Configs

Project-local configs are already committed for both `agent-device` (stdio) and `reactotron` (HTTP):

- Claude Code: [`.mcp.json`](../.mcp.json)
- Cursor: [`.cursor/mcp.json`](../.cursor/mcp.json)
- VS Code Copilot: [`.vscode/mcp.json`](../.vscode/mcp.json)
- Antigravity (project): [`.agents/mcp_config.json`](../.agents/mcp_config.json)

### Optional Global / Alternative CLI Setup

- **Claude Code CLI (global):**
  ```bash
  claude mcp add --transport http reactotron http://localhost:4567/mcp
  ```
- **Antigravity (global):** add to `~/.gemini/antigravity/mcp_config.json` (or `~/.gemini/config/mcp_config.json`):
  ```json
  {
    "mcpServers": {
      "agent-device": {
        "command": "agent-device",
        "args": ["mcp"]
      },
      "reactotron": {
        "type": "http",
        "url": "http://localhost:4567/mcp"
      }
    }
  }
  ```
- **Gemini CLI:**
  ```bash
  gemini mcp add -t http reactotron http://localhost:4567/mcp
  ```
- **Codex CLI (`~/.codex/config.toml`):**
  ```toml
  [mcp_servers.reactotron]
  url = "http://localhost:4567/mcp"
  ```
- **Windsurf (`~/.codeium/windsurf/mcp_config.json`):** use `"serverUrl": "http://localhost:4567/mcp"`.
- **Stdio-only clients (e.g., Claude Desktop):** bridge with `npx -y mcp-remote http://localhost:4567/mcp --allow-http`.
- **GUI editor PATH fix:** if an IDE cannot find `agent-device` or `adb`, set absolute paths and `ANDROID_HOME` + `PATH` inside your personal (non-committed) MCP config (`which node`, `which agent-device`).

---

## 4. Running E2E Flows

Never write credentials into `.ad` files. Export test credentials in your shell (`AD_VAR_*` populates `${APP_USER}` and `${APP_PASSWORD}`):

```bash
export AD_VAR_APP_USER="qa-user@example.com"
export AD_VAR_APP_PASSWORD="password123"

yarn qa:android
# or
yarn qa:ios
```

To generate JUnit XML reports (for CI):

```bash
yarn qa:android:junit
yarn qa:ios:junit
```

### Flow Inventory (`e2e/flows/`)

- `*-login-validation.ad` — Empty form & invalid email validation errors
- `*-login-home-logout.ad` — Sign in → Home → ProductDetail → Back → Settings → Log Out
- `*-features-lab.ad` — Sign in → Features Lab → Stacked Bottom Sheets → Toast & Network → Log Out
- `*-media-showcase.ad` — Sign in → Video Toolkit Showcase → Netflix OTT Experience → Toggle Play → Log Out

> **iOS Simulator tip:** On a fresh simulator, iOS Safari AutoFill may present a system `Save Password?` sheet after login. Tap **Save** once for your test credential (or disable AutoFill in Simulator Settings) so subsequent `ios-*.ad` flows are not interrupted by `com.apple.SafariViewService`.

---

## 5. Profiling One Action at a Time

Measure a single focused action (for example opening **Netflix OTT Experience** or switching tabs):

```bash
# 0. Open the dev app and navigate to Media Showcase
agent-device open com.rn_boilerplate_latest.dev --platform android

# 1. Baseline native memory & frame window
agent-device perf memory sample --json --platform android
agent-device perf frames --json --platform android

# 2. Record React commits
agent-device react-devtools profile start --platform android

# 3. Execute ONE action
agent-device press 'id="btn-launch-netflix"' --platform android
agent-device wait 'id="video-surface"' 15000 --platform android
agent-device wait 3000 --platform android

# 4. Inspect React commits & component report
agent-device react-devtools profile stop --platform android
agent-device react-devtools profile commit <commit-number>
agent-device react-devtools profile report <ComponentName>

# 5. Measure after-action native frames & memory
agent-device perf frames --json --platform android
agent-device perf memory sample --json --platform android
```

Additional checks:

- **Accessibility audit:** `agent-device audit --platform android` (or `--platform ios`)
- **Network inspection:** `agent-device network dump --platform android` or inspect `reactotron://network/log` via Reactotron MCP

---

## 6. Updating the Excel QA & Profiling Workbook

Record observed results, actual timings, and diagnosed file paths in [RN_Boilerplate_Latest_Test_Scenarios_and_Profiling.xlsx](./RN_Boilerplate_Latest_Test_Scenarios_and_Profiling.xlsx) across its three tabs:

1. **Summary** — Build/device metadata, pass/fail/pending totals, and static quality gate outcomes (`yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test:coverage`, `yarn knip:check`).
2. **Test Cases** — Individual `TC-xx` rows with steps, expected/actual results, platform, status, and file references.
3. **Profiling & Issues** — iOS/Android performance budgets (`< 16.6ms` commit, `< 5%` dropped frames, zero background renders) and prioritized issue tracker (`ISS-xx`).
