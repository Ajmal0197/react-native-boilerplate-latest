# Changelog

## 2.0.0 (2026-12-01)

- fix: native fullscreen keeps the play state and android's back on its screen
- chore(example): add repros for two react-native-video rc.0 subtitle bugs on ios
- feat!: migrate to react-native-video v7
- perf!: native press feedback and long press, worklet pans and a memoized settings menu
- perf!: v7 perf pass on gestures, the seek bar, the stores and the settings menu

### BREAKING CHANGE

- onLongPressStart receives LongPressGestureActiveEvent instead of a touch event,
  and the default PressFeedback no longer draws a material ripple.
- requires react-native-video 7 and react-native-nitro-modules.
  videoProps, videoRef and v6 track shapes are replaced; see the migration guide.
- state.naturalSize and state.resizeMode are removed, with the SET_NATURAL_SIZE,
  SET_RESIZE_MODE, TOGGLE_PLAY_PAUSE and TOGGLE_MUTE actions.

## 1.4.0 (2026-11-30)

- feat: tv focus api, skip button, seek bar segments and tv scrub state
- feat: tvfocusedstyle keeps a button's own fill and shows focus its own way on tv
- perf: a custom seek bar holds its position while the controls are hidden

## 1.3.0 (2026-11-22)

- feat: a preview of the subtitle style, drawn as the player draws it
- feat: subtitle files can carry their own request headers
- fix: subtitles stay clear of the play button while the player buffers

## 1.2.0 (2026-11-20)

- fix: android fullscreen resolves its promise once, from the ui thread
- fix: buttons take clicks on web again after the controls fade out
- fix: example crashed on web after the portrait lock at startup
- fix: ios reads the fullscreen flag on the main queue, where it's written
- fix: overlays above custom controls on web, the menu's text colour, and web accessibility
- fix: pre-commit hook failed on every commit that deletes a file
- fix: settle the state layer after the re-audit
- fix: subtitle overlap, settings sheet insets and fullscreen on android and ios
- docs: fix pages the re-audit found wrong
- docs: fix the provider state table, the media hook examples and config wording
- docs: record the second audit round in claude.md
- refactor: finish the component patterns after the re-audit
- refactor: one implementation per component pattern
- refactor: one implementation per player action, and fullscreen in one folder
- refactor: one owner each for config, theme, window size and controls
- refactor: one subtitle error policy, and tests for the per-source reset
- refactor: one tracks module for languages, labels and track picking
- refactor: remove comments that only restate the code
- refactor: subtitles own their track handling, and draw once per player
- refactor: the menu as generic parts, and the settings menu built from data
- refactor: the settings store holds caption tracks, and tests that pass on any machine
- chore: tidy up after the refactor groups
- test: keep only tests that fail on a regression
- feat: draw subtitles in js with full styling instead of the native renderer

## 1.1.0 (2026-11-14)

- feat: add test ids to every part of the player for end-to-end tests

## 1.0.0 (2026-11-01)

- feat: add before and after menu item slots to the settings menu
- feat: drive the player with a tv remote on android tv
- chore: declare the example tabs for expo router 58 and regenerate its native projects for tv
- feat!: move gestures to gesture handler 3 hooks and bump to expo sdk 58
- fix: name audio and caption tracks by their language when the player gives them no title

### BREAKING CHANGE

- react-native-gesture-handler 3 or later is required

## 0.13.0 (2026-10-19)

- feat: add caption menu slots, custom menu views and pinned caption tracks
- feat: default tracks to the device language and add theme colors for up next buttons

## 0.12.0 (2026-10-15)

- fix: fix player, track and gesture bugs, and the fullscreen double tap
- feat: add a video overlay and a tint behind the controls
- feat: add an up next card and a state selector, cut player re-renders
- feat: add swipe callbacks and a before title slot

## <small>0.11.1 (2026-10-11)</small>

- fix: skip menu exit animations when the sheet closes
- chore: update yarn.lock for the new reanimated and worklets peer ranges

## 0.11.0 (2026-10-09)

- feat: add picture-in-picture support and speed, audio, quality and skip icons
- feat: replace icon glow with soft shadows, add hover and press feedback, require reanimated 4.5

## 0.10.0 (2026-10-05)

- feat: add components prop to bring your own sheet, slider, spinner and press feedback
- feat: let the menu sheet open above navigation with a root portal host
- feat(bottom-sheet): adapt layout for landscape and tv, and fix pre-commit tooling
- chore: upgrade example to Expo SDK 57 and react-native-tvos 0.86
- chore(docs): upgrade to next 16 and fumadocs 16
- fix: RN 0.86 compatibility and iOS fullscreen native module
- fix(web): resolve bottom sheet crashes on react-native-web

## 0.9.0 (2026-04-26)

- refactor: new detailed color tokens and double tap bug fix
- feat: popover implementation for menu

## <small>0.8.2 (2026-04-19)</small>

- Fix muted playback by guarding audio track selection and honoring iOS silent switch behavior (#1)

## 0.8.0 (2026-04-19)

- feat: refactor baseiconbutton to support optional icon prop and remove bottomsheet component

## <small>0.7.2 (2026-02-08)</small>

- refactor: enhance time formatting logic to handle invalid inputs and support hours

## <small>0.7.1 (2026-02-01)</small>

- refactor(components): extract basebutton and improve react compiler compatibility

## 0.7.0 (2026-01-28)

- feat(ui): upgrade layout, menu animations and icon styles

## 0.6.0 (2026-01-17)

- feat: add custom video track type with label/uri support
- refactor(core): fix memory leaks, stale closures and improve api naming
- refactor(hooks): improve api with explicit types, callbacks and fullscreen controls

## 0.5.0 (2026-01-07)

- chore: bump example app's expo version
- chore: update release-it version
- refactor(components): remove videosource type and fix circular dependencies
- refactor(example): restructure example app and refine fullscreen orientation
- feat: replace lucide-react-native with custom svg icons
- docs: update audio track type and readme

## 0.4.0 (2025-10-07)

- feat(video): enable custom audio and video track support in player & surface
- fix(ci): correct indentation for push and pull_request triggers
- docs(customization): add theme selector example to showcase theming capabilities
- docs(examples): enhance video player component demos and usage
- refactor(example): refactor example app [skip ci]

## 0.3.0 (2025-09-16)

- feat(example): add android release build configuration
- feat(gestures): add long press gesture and playback rate control
- docs: restructure and enhance documentation with interactive examples
- fix(ci): fix typecheck actions failing due to no docs build, update readme.md

## 0.2.0 (2025-09-15)

- feat(docs): migrate to fumadocs and enhance web compatibility
- feat(layout): enhance default-layout with customizable slots for better ui flexibility
- feat(progress): add playable duration and enhance progress bar
- feat(web): implement native fullscreen and refactor theme
- chore: update readme and vercel.json
- chore: update scripts, configs, and refactor imports [skip ci]
- chore(build): configure monorepo for docs build and deployment [skip ci]
- docs: add vercel configuration for deployment [skip vercel]
- docs: update readme [skip ci]
- feat(video, layout): improve video integration and streamline layouts
- refactor(docs): fallback to ssr
- refactor(gitignore): exclude docs/src/lib

## 0.2.0-rc.2 (2025-09-08)

- docs: restructure providers and enable react native components in docs
- docs(refactor): improve documentation structure and clarity
- feat(player): overhaul layouts and controls
- refactor: enhance pre-commit script and update readme with new demo assets
- refactor: improve components, hooks, and track handling
- refactor: remove bare example, remove radio from menu, fix video width
- refactor: update ci to use expo example, add docs guidelines, remove menu from video-player
- refactor(gestures): unify tap handling and simplify example app
- chore: assets for readme and docs site

## 0.2.0-rc.1 (2025-09-03)

- docs: complete overhaul of documentation
- docs: improve hooks, providers, and layout documentation
- refactor: web compatibility, new hook for orientation, and changes to handle tv fullscreen
- refactor(utils): improve rotation detection and layout handling
- feat(docs): redesign homepage and implement dark theme
- feat(menu): add nestable settings menu with advanced components
- feat(docs,components): enhance documentation and refactor structure
- feat(settings | layout): add unified track selection for video, audio, and text
- fix: update import paths and improve fullscreen handling for non-web platforms

## 0.2.0-rc.0 (2025-08-29)

- refactor: bare example working now, other deps and theming fix, changes in basic-example in docs
- refactor: dimensions of video-player a better fullscreen native api
- refactor: move example to expo folder, add bare rn-example and config updates
- refactor: new file/folder structure
- refactor: remove bottomsheetprovider and integrate portalhost
- refactor: remove dependency on zustand, fix linting and formatting
- refactor: remove unused layouts, video-overlay; use minimal-layout in video-player example
- refactor: rename library to react-native-video-toolkit and all references accordingly
- refactor(gestures): migrate to hook-based architecture
- feat: add better stylings and new video player controls to default layout
- feat: add sample video selection in example and improve video player controls
- feat: add single/double tap handlers and android native support, fix progress bar
- feat: added a lot
- feat: enhance player extensibility, web support, and theme refactor
- feat: implement husky
- feat: implement turbo modules for fullscreen gandling and screen orientation
- feat: integrate expo-router and refactor app structure in example/expo
- feat(player): add extensibility callbacks and improve gestures
- feat(settings): add settings bottom sheet
- fix: works on android now
- fix(ci): update ci.yml to ignore docs dir and rename deploy.yml to docs.yml
- fix(docs): update production url [skip ci]
- fix(gestures): add gesture handling for icon-buttons to avoid interfering with single tap
- fix(temp): temporary fix to web android still not working
- docs: fix getting started and theming for docs
- docs: improve documentation and fix progress bar seek issue
- docs: update readme [skip ci]
- feat(docs, ci): set up docusaurus documentation and deployment
- feat(jsdocs | web): add jsdocs in the code, fix web export ci by removing resolvers in metro config
- first commit
- fix :intermediary
- chore: delete temp test
- chore: remove zustand
