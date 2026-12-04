---
trigger: model_decision
description: >-
  Enforces verifying React Native libraries on https://reactnative.directory/
  for maintenance, download popularity, New Architecture support, and bare
  iOS/Android project fit, and asking the user before installing or keeping
  questionable packages.
---

# React Native Library Verification Rule

Whenever the user asks to install, recommend, replace, or audit a React Native
library—or before editing `dependencies` / `devDependencies` in `package.json`
or `packages/*/package.json`:

1. Activate and follow `.agents/skills/rn-directory-check/SKILL.md`.
2. Verify every candidate or audited package against
   `https://reactnative.directory/` for:
   - **Maintained status** (`unmaintained` is false / actively maintained)
   - **Popularity** (`downloads` compared with top alternatives sorted by
     `order=downloads&direction=descending`)
   - **Project relevance** (New Architecture support, bare `ios` + `android`
     compatibility, and no overlap with existing stack in `package.json`)
3. Present the directory findings (and top-downloaded alternatives if a better or
   maintained option exists) and **ask the user for confirmation** before
   running `yarn add` or changing `package.json`.
