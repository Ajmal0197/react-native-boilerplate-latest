---
name: rn-directory-check
description: >-
  Verifies React Native libraries against https://reactnative.directory/ before
  recommending or installing them, and audits installed dependencies in
  package.json for maintenance status, download popularity, New Architecture
  support, and bare iOS/Android project relevance. Use whenever adding,
  evaluating, replacing, or auditing a React Native library.
---

# React Native Directory Verification

Verify candidate or installed libraries against `https://reactnative.directory/`
and this repository's constraints before installing, recommending, or keeping
them.

## 1. Check Project Context First

Inspect [package.json](../../package.json) (and any workspace `packages/*/package.json`)
before searching externally:

- **React Native & Architecture**: Bare React Native CLI (`0.88+`) with **New
  Architecture** (Fabric + TurboModules) enabled.
- **Platforms**: Bare `ios` and `android` (do not pick Expo Go-only packages or
  libraries incompatible with bare RN CLI).
- **Existing Stack**: Check if an installed dependency already solves the need
  (e.g., `react-native-reanimated`, `react-native-worklets`,
  `react-native-gesture-handler`, `react-native-unistyles`,
  `react-native-mmkv`, `@legendapp/list`, `react-native-nitro-modules`,
  `react-native-video`, `@swmansion/react-native-bottom-sheet`, `zustand`,
  `@reduxjs/toolkit`).

## 2. Query React Native Directory

Query the public JSON endpoints on `reactnative.directory` (run outside the
network-restricted sandbox if `curl` is blocked, or use web search):

- **Search & rank alternatives by downloads**:
  ```bash
  curl -s "https://reactnative.directory/api/libraries?search=<keyword>&isMaintained=true&newArchitecture=true&ios=true&android=true&order=downloads&direction=descending&limit=10"
  ```
- **Verify a specific package or audit installed packages**:
  ```bash
  curl -s "https://reactnative.directory/api/libraries?search=<package-name>"
  curl -s "https://reactnative.directory/api/libraries/check?packages=<pkg1>,<pkg2>"
  ```

Evaluate these fields for each candidate or installed package:

1. **Maintained (`unmaintained`)**: Reject or flag any library marked
   `unmaintained: true` (or with stale/archived repo status).
2. **Adoption (`downloads`)**: Compare monthly npm `downloads` against the top
   results sorted with `order=downloads&direction=descending`. Prefer the most
   widely adopted, actively maintained option unless a lighter alternative has a
   clear technical advantage.
3. **Project Relevance & Compatibility**:
   - `newArchitecture`: Confirm New Architecture support (avoid legacy-bridge-only
     libraries on RN `0.88+`).
   - `ios` & `android`: Confirm support for both platforms without requiring Expo
     Go.
   - `alternatives`: Check directory-suggested `alternatives` when a package is
     unmaintained or missing New Architecture support.
   - Supply-chain & size: Check native/JS footprint and overlap with existing
     dependencies in `package.json`.

## 3. Ask & Confirm Before Installing

Do **not** install a package (`yarn add`) or modify `package.json` until you:

1. Summarize the directory check (package name, maintained status, download
   count, `newArchitecture` + `ios`/`android` support, and stronger alternatives
   if any exist).
2. **Ask the user to confirm** which library to install, keep, or replace.
