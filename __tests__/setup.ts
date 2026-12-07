// Mock react-native-video
jest.mock('react-native-video', () => {
  const React = require('react');
  const { View } = require('react-native');

  const createPlayer = (source?: any) => {
    const listeners = new Map<string, Set<(...args: any[]) => void>>();
    const player: any = {
      source,
      play: jest.fn(() => {
        player.isPlaying = true;
      }),
      pause: jest.fn(() => {
        player.isPlaying = false;
      }),
      seekTo: jest.fn((time: number) => {
        player.currentTime = time;
      }),
      seekBy: jest.fn((delta: number) => {
        player.currentTime += delta;
      }),
      preload: jest.fn().mockResolvedValue(undefined),
      initialize: jest.fn().mockResolvedValue(undefined),
      replaceSourceAsync: jest.fn().mockResolvedValue(undefined),
      release: jest.fn(),
      rate: 1.0,
      volume: 1.0,
      muted: false,
      loop: false,
      progressUpdateInterval: 250,
      currentTime: 0,
      duration: 100,
      isPlaying: false,
      status: 'idle',
      ignoreSilentSwitchMode: 'ignore',
      mixAudioMode: 'auto',
      playInBackground: false,
      playWhenInactive: false,
      showNotificationControls: false,
      disableAudioSessionManagement: false,
      addEventListener: jest.fn(
        (event: string, cb: (...args: any[]) => void) => {
          let set = listeners.get(event);
          if (!set) {
            set = new Set();
            listeners.set(event, set);
          }
          set.add(cb);
          return { remove: () => set?.delete(cb) };
        },
      ),
      clearAllEvents: jest.fn(() => listeners.clear()),
      getAvailableAudioTracks: jest.fn(() => []),
      selectAudioTrack: jest.fn(),
      getAvailableVideoTracks: jest.fn(() => []),
      selectVideoTrack: jest.fn(),
      getAvailableTextTracks: jest.fn(() => []),
      selectTextTrack: jest.fn(),
      __emit: (event: string, ...args: any[]) => {
        const set = listeners.get(event);
        if (!set) return;
        for (const cb of [...set]) cb(...args);
      },
    };
    return player;
  };

  const useVideoPlayer = jest.fn((source, setup) => {
    const key = JSON.stringify(source);
    const ref = React.useRef(null) as {
      current: { key: string; player: ReturnType<typeof createPlayer> } | null;
    };
    if (!ref.current || ref.current.key !== key) {
      ref.current?.player.release();
      const player = createPlayer(source);
      if (typeof setup === 'function') {
        setup(player);
      }
      ref.current = { key, player };
    }
    return ref.current.player;
  });

  const VideoView = React.forwardRef((props: any, ref: any) => {
    React.useImperativeHandle(ref, () => ({
      enterFullscreen: jest.fn(),
      exitFullscreen: jest.fn(),
      enterPictureInPicture: jest.fn(),
      exitPictureInPicture: jest.fn(),
      canEnterPictureInPicture: jest.fn(() => false),
      addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    }));
    return React.createElement(View, {
      ...props,
      testID: props.testID ?? 'mock-video-view',
    });
  });

  return {
    __esModule: true,
    useVideoPlayer,
    useEvent: jest.fn(() => undefined),
    VideoPlayer: jest.fn(() => createPlayer()),
    VideoView,
    setAudioSessionManagementDisabled: jest.fn().mockResolvedValue(undefined),
    default: VideoView,
  };
});

// Built-in Jest matchers are included directly in @testing-library/react-native v12.4+
jest.mock('react-native-keys', () => {
  const keys: Record<string, any> = {
    APP_NAME: 'RNBoilerplate',
    API_BASE_URL: 'https://jsonplaceholder.typicode.com',
    APP_ENV: 'development',
    ENABLE_DEV_TOOLS: 'true',
    BUNDLE_ID: 'com.rn_boilerplate_latest',
    PACKAGE_ID: 'com.rn_boilerplate_latest',
    TIMEOUT_MS: '15000',
    secureFor: jest.fn((k: string) => {
      if (k === 'API_BASE_URL') return 'https://jsonplaceholder.typicode.com';
      if (k === 'SECRET_KEY') return 'test_secret_key';
      if (k === 'MMKV_ENCRYPTION_KEY') return 'test_mmkv_encryption_key';
      return '';
    }),
    publicFor: jest.fn((k: string) => keys[k] || ''),
    publicKeys: jest.fn(() => ({ ...keys })),
  };

  return {
    __esModule: true,
    default: keys,
    ...keys,
  };
});

import '../src/theme';
import '../src/services/i18n';

// Mock react-native-worklets
jest.mock('react-native-worklets', () => {
  return require('react-native-worklets/src/mock');
});

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  try {
    const {
      ReanimatedModule,
    } = require('react-native-reanimated/src/ReanimatedModule');
    if (ReanimatedModule) {
      ReanimatedModule.setCSSEventHandler = () => {};
    }
  } catch {
    // ReanimatedModule might already be mocked or unavailable in environment
  }
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock react-native-mmkv
jest.mock('react-native-mmkv', () => {
  const createMockStorage = () => {
    const store = new Map<string, any>();
    return {
      set: jest.fn((key: string, val: any) => store.set(key, val)),
      getString: jest.fn((key: string) => store.get(key)),
      getBoolean: jest.fn((key: string) => store.get(key)),
      getNumber: jest.fn((key: string) => store.get(key)),
      remove: jest.fn((key: string) => store.delete(key)),
      delete: jest.fn((key: string) => store.delete(key)),
      clearAll: jest.fn(() => store.clear()),
    };
  };
  return {
    createMMKV: jest.fn(() => createMockStorage()),
    MMKV: jest.fn().mockImplementation(() => createMockStorage()),
  };
});

// Mock react-native-localize
jest.mock('react-native-localize', () => ({
  getLocales: () => [
    {
      countryCode: 'US',
      languageTag: 'en-US',
      languageCode: 'en',
      isRTL: false,
    },
  ],
  getNumberFormatSettings: () => ({
    decimalSeparator: '.',
    groupingSeparator: ',',
  }),
  getCalendar: () => 'gregorian',
  getCountry: () => 'US',
  getCurrencies: () => ['USD'],
  getTemperatureUnit: () => 'fahrenheit',
  getTimeZone: () => 'America/New_York',
  uses24HourClock: () => false,
  usesMetricSystem: () => false,
  findBestAvailableLanguage: () => ({ languageTag: 'en', isRTL: false }),
}));

// Mock react-native-notify-kit
jest.mock('react-native-notify-kit', () => ({
  requestPermission: jest.fn().mockResolvedValue({ authorizationStatus: 1 }),
  createChannel: jest.fn().mockResolvedValue('default_channel'),
  displayNotification: jest.fn().mockResolvedValue('notification_id'),
  createTriggerNotification: jest.fn().mockResolvedValue('trigger_id'),
  cancelNotification: jest.fn().mockResolvedValue(undefined),
  cancelAllNotifications: jest.fn().mockResolvedValue(undefined),
  AndroidImportance: { NONE: 0, MIN: 1, LOW: 2, DEFAULT: 3, HIGH: 4 },
  TriggerType: { TIMESTAMP: 0, INTERVAL: 1 },
}));

// Mock react-native-keyboard-controller
jest.mock('react-native-keyboard-controller', () => {
  const React = require('react');
  const { View, ScrollView } = require('react-native');
  return {
    KeyboardProvider: ({ children }: any) =>
      React.createElement(View, null, children),
    KeyboardAwareScrollView: React.forwardRef(
      ({ children, ...props }: any, ref: any) =>
        React.createElement(ScrollView, { ...props, ref }, children),
    ),
    useKeyboardHandler: jest.fn(),
    useKeyboardAnimation: jest.fn(() => ({
      height: { value: 0 },
      progress: { value: 0 },
    })),
    useKeyboardState: jest.fn(selector =>
      selector
        ? selector({ isVisible: false, height: 0, appearance: 'light' })
        : { isVisible: false, height: 0, appearance: 'light' },
    ),
    useReanimatedKeyboardAnimation: jest.fn(() => ({
      height: { value: 0 },
      progress: { value: 0 },
    })),
  };
});

// Mock @lokal-dev/react-native-bugbubble
jest.mock('@lokal-dev/react-native-bugbubble', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    BugBubble: () => React.createElement(View, null),
  };
});

// Mock react-native-restart
jest.mock('react-native-restart', () => ({
  restart: jest.fn(),
}));

// Mock react-native-safe-area-context
jest.mock('@legendapp/list/react-native', () => {
  const React = require('react');
  const { FlatList } = require('react-native');
  return {
    LegendList: (props: any) => React.createElement(FlatList, props),
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  return {
    SafeAreaProvider: ({ children }: any) =>
      React.createElement(View, null, children),
    SafeAreaView: ({ children, ...props }: any) =>
      React.createElement(View, props, children),
    initialWindowMetrics: {
      insets: inset,
      frame,
    },
    SafeAreaConsumer: ({ children }: any) => children(inset),
    SafeAreaInsetsContext: React.createContext(inset),
    SafeAreaFrameContext: React.createContext(frame),
    useSafeAreaInsets: jest.fn(() => inset),
    useSafeAreaFrame: jest.fn(() => frame),
  };
});

// Mock react-native-nitro-modules
jest.mock('react-native-nitro-modules', () => ({
  NitroModules: {
    hasHybridObject: jest.fn(
      (name: string) => name === 'VideoViewViewManagerFactory',
    ),
    createHybridObject: jest.fn(),
  },
}));

// Mock react-native-tab-view
jest.mock('react-native-tab-view', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  return {
    TabView: ({ renderScene, renderTabBar, navigationState }: any) => {
      return React.createElement(
        View,
        { testID: 'mock-tab-view' },
        renderTabBar
          ? renderTabBar({ navigationState, jumpTo: jest.fn() })
          : null,
        // Render all tab scenes in test environment for seamless interaction
        navigationState.routes.map((route: any) =>
          React.createElement(
            View,
            { key: route.key, testID: `tab-scene-${route.key}` },
            renderScene ? renderScene({ route }) : null,
          ),
        ),
      );
    },
    TabBar: ({ navigationState }: any) => {
      return React.createElement(
        View,
        { testID: 'mock-tab-bar' },
        navigationState.routes.map((r: any) =>
          React.createElement(Text, { key: r.key }, r.title),
        ),
      );
    },
    SceneMap: (scenes: any) => {
      return ({ route }: any) => {
        const Component = scenes[route.key];
        return Component ? React.createElement(Component) : null;
      };
    },
  };
});

// Mock react-native-gesture-handler
jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { View } = require('react-native');

  const createGesture = () => {
    const gesture: any = {};
    const chainMethods = [
      'numberOfTaps',
      'maxDuration',
      'maxDelay',
      'minDistance',
      'minPointers',
      'maxPointers',
      'minDuration',
      'onBegin',
      'onStart',
      'onUpdate',
      'onChange',
      'onEnd',
      'onFinalize',
      'onTouchesDown',
      'onTouchesMove',
      'onTouchesUp',
      'onTouchesCancelled',
      'enabled',
      'shouldCancelWhenOutside',
      'hitSlop',
    ];
    chainMethods.forEach(method => {
      gesture[method] = jest.fn(() => gesture);
    });
    return gesture;
  };

  const Gesture = {
    Tap: jest.fn(() => createGesture()),
    Pan: jest.fn(() => createGesture()),
    Pinch: jest.fn(() => createGesture()),
    LongPress: jest.fn(() => createGesture()),
    Rotation: jest.fn(() => createGesture()),
    Fling: jest.fn(() => createGesture()),
    Simultaneous: jest.fn((..._args: any[]) => createGesture()),
    Exclusive: jest.fn((..._args: any[]) => createGesture()),
    Race: jest.fn((..._args: any[]) => createGesture()),
  };

  const GestureDetector = ({ children }: any) => {
    return React.createElement(React.Fragment, null, children);
  };

  return {
    GestureHandlerRootView: ({ children, ...props }: any) =>
      React.createElement(View, props, children),
    GestureDetector,
    Gesture,
    useTapGesture: jest.fn((config?: any) => ({ ...createGesture(), config })),
    usePanGesture: jest.fn((config?: any) => ({ ...createGesture(), config })),
    useLongPressGesture: jest.fn((config?: any) => ({
      ...createGesture(),
      config,
    })),
    usePinchGesture: jest.fn((config?: any) => ({
      ...createGesture(),
      config,
    })),
    useRotationGesture: jest.fn((config?: any) => ({
      ...createGesture(),
      config,
    })),
    useFlingGesture: jest.fn((config?: any) => ({
      ...createGesture(),
      config,
    })),
    useHoverGesture: jest.fn((config?: any) => ({
      ...createGesture(),
      config,
    })),
    useManualGesture: jest.fn((config?: any) => ({
      ...createGesture(),
      config,
    })),
    useNativeGesture: jest.fn((config?: any) => ({
      ...createGesture(),
      config,
    })),
    useExclusiveGestures: jest.fn((...args: any[]) => ({
      type: 'ExclusiveGesture',
      gestures: args,
    })),
    useSimultaneousGestures: jest.fn((...args: any[]) => ({
      type: 'SimultaneousGesture',
      gestures: args,
    })),
    useCompetingGestures: jest.fn((...args: any[]) => ({
      type: 'CompetingGesture',
      gestures: args,
    })),
    PanGestureHandler: ({ children }: any) => children,
    TapGestureHandler: ({ children }: any) => children,
    State: {},
    Directions: {},
  };
});

// Mock @swmansion/react-native-bottom-sheet
jest.mock('@swmansion/react-native-bottom-sheet', () => {
  const React = require('react');
  const { View } = require('react-native');

  const BottomSheetProvider = ({ children }: any) =>
    React.createElement(
      View,
      { testID: 'mock-bottom-sheet-provider' },
      children,
    );

  const ModalBottomSheet = ({ children, surface, ...props }: any) => {
    return React.createElement(
      View,
      {
        ...props,
        testID: props.testID || 'mock-modal-bottom-sheet',
      },
      surface,
      children,
    );
  };

  const BottomSheet = ({ children, ...props }: any) =>
    React.createElement(View, props, children);

  return {
    __esModule: true,
    BottomSheetProvider,
    ModalBottomSheet,
    BottomSheet,
  };
});

// Mock react-native-toast-message
jest.mock('react-native-toast-message', () => {
  const React = require('react');
  const { View } = require('react-native');

  const mockToast = {
    show: jest.fn(),
    hide: jest.fn(),
  };

  const ToastComponent = Object.assign(
    () => React.createElement(View, { testID: 'mock-toast-root' }),
    mockToast,
  );

  return {
    __esModule: true,
    default: ToastComponent,
    Toast: ToastComponent,
  };
});

// Mock react-native-orientation-director
jest.mock('react-native-orientation-director', () => ({
  __esModule: true,
  default: {
    lockTo: jest.fn(),
    unlock: jest.fn(),
    isLockableOrientation: jest.fn(() => true),
  },
  Orientation: { portrait: 1, landscape: 5 },
}));

// Mock VideoToolkit TurboModule
jest.mock('react-native-video-toolkit/NativeVideoToolkit', () => {
  const module = {
    enterFullscreen: jest.fn(async () => true),
    exitFullscreen: jest.fn(async () => true),
    isFullscreen: jest.fn(async () => false),
    isPictureInPictureSupported: jest.fn(() => false),
  };
  return { __esModule: true, NativeVideoToolkit: module, default: module };
});
