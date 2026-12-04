export interface ToolkitFeatureFlags {
  autoPlay: boolean;
  autoHideControls: boolean;
  enableDoubleTapGestures: boolean;
  enablePanGestures: boolean;
  enableFullscreen: boolean;
  enableScreenRotation: boolean;
  enablePictureInPicture: boolean;
  nativeFullscreen: boolean;
  showSkipIntro: boolean;
  showUpNext: boolean;
  showSegments: boolean;
  loopPlayback: boolean;
}

export type ThemePresetName = 'cinema' | 'sports' | 'minimal';

export interface FeatureToggleGroup {
  title: string;
  items: { key: keyof ToolkitFeatureFlags; label: string; desc: string }[];
}

export const INITIAL_BOARD_FEATURES: ToolkitFeatureFlags = {
  autoPlay: false,
  autoHideControls: true,
  enableDoubleTapGestures: true,
  enablePanGestures: true,
  enableFullscreen: true,
  enableScreenRotation: true,
  enablePictureInPicture: true,
  nativeFullscreen: false,
  showSkipIntro: true,
  showUpNext: true,
  showSegments: true,
  loopPlayback: false,
};

export const FEATURE_TOGGLE_GROUPS: FeatureToggleGroup[] = [
  {
    title: 'Playback & Controls',
    items: [
      {
        key: 'autoPlay',
        label: 'Auto Play on Load',
        desc: 'Automatically start playback once stream metadata loads',
      },
      {
        key: 'autoHideControls',
        label: 'Auto-Hide Controls',
        desc: 'Fade controls out after inactivity while video plays',
      },
      {
        key: 'loopPlayback',
        label: 'Loop Playback',
        desc: 'Restart playback seamlessly when reaching end of stream',
      },
      {
        key: 'showSegments',
        label: 'Progress Bar Segments',
        desc: 'Highlight intro and outro chapters on Reanimated scrubber',
      },
    ],
  },
  {
    title: 'Gestures & Orientation',
    items: [
      {
        key: 'enableDoubleTapGestures',
        label: 'Double-Tap 10s Seek',
        desc: 'RNGH 3 left/right double-tap seek with animated feedback',
      },
      {
        key: 'enablePanGestures',
        label: 'Vertical Swipe & Gestures',
        desc: 'Vertical pan gestures for player brightness/volume hooks',
      },
      {
        key: 'enableFullscreen',
        label: 'Fullscreen Control',
        desc: 'Show fullscreen toggle button with immersive system UI',
      },
      {
        key: 'enableScreenRotation',
        label: 'Auto Rotate Fullscreen',
        desc: 'Lock landscape via Orientation Director on fullscreen',
      },
    ],
  },
  {
    title: 'Subtitles, Overlays & PiP',
    items: [
      {
        key: 'nativeFullscreen',
        label: 'Native Player Fullscreen',
        desc: 'Use OS native fullscreen controls instead of custom toolkit overlay',
      },
      {
        key: 'showSkipIntro',
        label: 'Skip Intro Button',
        desc: 'Floating VideoPlayer.SkipButton overlay during intro range',
      },
      {
        key: 'showUpNext',
        label: 'Up Next Overlay Card',
        desc: 'Countdown VideoPlayer.UpNext prompt near end of video',
      },
      {
        key: 'enablePictureInPicture',
        label: 'Picture-in-Picture Button',
        desc: 'Show OS PiP control when supported by native configuration',
      },
    ],
  },
];
