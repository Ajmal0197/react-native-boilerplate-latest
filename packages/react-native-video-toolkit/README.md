<div align="center">
  <h1>react-native-video-toolkit</h1>
  <img src="./assets/icon.png" width="100" height="100" alt="react-native-video-toolkit logo" />
</div>

Modular, customizable video player UI toolkit for React Native built on `react-native-video` v7, `react-native-reanimated` 4, `react-native-gesture-handler` 3, and `react-native-nitro-modules`.

---

## Table of Contents

- [Features](#features)
- [Platform Compatibility](#platform-compatibility)
- [Installation](#installation)
- [Usage](#usage)
- [Ad Support](#ad-support)
- [License](#license)

---

## Features

- **Customizable UI & Layouts** – Build custom players with composable controls or start with `DefaultLayout`.
- **Theming Support** – Customize colors, typography, icon sizing, and ad cue accents via `VideoProvider` `theme`.
- **Gesture Handling** – Worklet pan gestures, single/double-tap seek, and native 2x long-press boost.
- **Native & Toolkit Fullscreen** – Supports custom overlay fullscreen (`fullscreenMode: 'toolkit'`) or OS player fullscreen (`fullscreenMode: 'native'`).
- **Audio, Video Quality & Subtitles** – Multi-track selection UI with external `.vtt`/`.srt` subtitle support and memoized settings menus.
- **Picture-in-Picture (PiP)** – Hardware/manifest capability checks with safe fallback handling.
- **Client-Side Ad Breaks** – Built-in pre-roll, mid-roll, and post-roll orchestration with skip countdown, cue markers, click-throughs, and gesture/seek locks.
- **TV Support** – D-pad focus routing and remote seek scrubbing.

---

## Platform Compatibility

| Platform   | Supported |
| ---------- | :-------: |
| Android    |    ✅     |
| iOS        |    ✅     |
| Android TV |    ✅     |
| Web        |    ✅     |

---

## Installation

Workspace package used alongside the required peer dependencies:

- `react-native-video`
- `react-native-nitro-modules`
- `react-native-reanimated`
- `react-native-worklets`
- `react-native-gesture-handler`
- `react-native-svg`
- `@swmansion/react-native-bottom-sheet`
- `react-native-orientation-director` (optional, for toolkit fullscreen orientation lock)

> [!NOTE]
> On **iOS**, toolkit fullscreen hides the status bar when `UIViewControllerBasedStatusBarAppearance` is `false` in `Info.plist`.

---

## Usage

```tsx
import {
  VideoProvider,
  VideoPlayer,
  DefaultLayout,
} from 'react-native-video-toolkit';

export const PlayerScreen = () => {
  return (
    <VideoProvider config={{ autoPlay: true }}>
      <VideoPlayer
        source={{ uri: 'https://example.com/video.mp4' }}
        events={{
          onLoad: data => console.log('Loaded:', data.duration),
        }}
      >
        <DefaultLayout title="Sample Video" />
      </VideoPlayer>
    </VideoProvider>
  );
};
```

---

## Ad Support

Pass client-side `ads` breaks (`'preroll'`, mid-roll timestamp in seconds, or `'postroll'`) to `VideoPlayer`:

```tsx
<VideoPlayer
  source={{ uri: 'https://example.com/movie.mp4' }}
  ads={[
    {
      id: 'pre-1',
      source: 'https://example.com/ad.mp4',
      at: 'preroll',
      skipAfter: 5,
    },
    {
      id: 'mid-1',
      source: 'https://example.com/mid.mp4',
      at: 30,
      skipAfter: 5,
    },
  ]}
>
  <DefaultLayout title="Movie Title" />
</VideoPlayer>
```

---

## License

MIT
