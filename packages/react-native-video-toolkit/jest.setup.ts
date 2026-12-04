/* global jest */
// Mocks for the native parts the toolkit's components touch, so they render under Jest.

jest.mock('react-native-worklets', () =>
  require('react-native-worklets/lib/module/mock'),
);

const mockNoop = () => {};

const mockCreateReanimated = () => {
  const actualMock = jest.requireActual('react-native-reanimated/mock');
  const ReactActual = jest.requireActual('react');
  let activeUpdater: (() => void) | null = null;

  const createReactiveSharedValue = (init: unknown) => {
    const inner = actualMock.makeMutable
      ? actualMock.makeMutable(init)
      : {
          value: init,
          get: () => init,
          set: mockNoop,
          modify: mockNoop,
          addListener: mockNoop,
          removeListener: mockNoop,
        };
    const listeners = new Set<() => void>();
    return new Proxy(inner, {
      get(target, prop) {
        if (prop === 'value' && activeUpdater) {
          listeners.add(activeUpdater);
        }
        if (prop === 'set') {
          return (next: unknown) => {
            const prev = target.value;
            if (typeof next === 'function') {
              target.value = next(prev);
            } else {
              target.value = next;
            }
            if (!Object.is(prev, target.value)) {
              for (const listener of [...listeners]) listener();
            }
          };
        }
        return target[prop as keyof typeof target];
      },
      set(target, prop, newValue) {
        if (prop === 'value') {
          const prev = target.value;
          target.value = newValue;
          if (!Object.is(prev, newValue)) {
            for (const listener of [...listeners]) listener();
          }
          return true;
        }
        target[prop as keyof typeof target] = newValue;
        return true;
      },
    });
  };

  return {
    __esModule: true,
    ...actualMock,
    makeMutable: (init: unknown) => createReactiveSharedValue(init),
    useSharedValue: (init: unknown) =>
      ReactActual.useState(() =>
        createReactiveSharedValue(typeof init === 'function' ? init() : init),
      )[0],
    useAnimatedStyle: (updater: () => unknown) => {
      const [, forceRender] = ReactActual.useReducer((c: number) => c + 1, 0);
      const mountedRef = ReactActual.useRef(true);
      ReactActual.useEffect(() => {
        mountedRef.current = true;
        return () => {
          mountedRef.current = false;
        };
      }, []);
      const notifyRef = ReactActual.useRef(null) as {
        current: (() => void) | null;
      };
      if (!notifyRef.current) {
        notifyRef.current = () => {
          if (mountedRef.current) forceRender();
        };
      }
      const prev = activeUpdater;
      activeUpdater = notifyRef.current;
      try {
        return updater();
      } finally {
        activeUpdater = prev;
      }
    },
  };
};

jest.mock('react-native-reanimated', () => mockCreateReanimated());

// react-native-video 7, faked: `useVideoPlayer` returns a `FakeVideoPlayer` that tests drive
// (`lastPlayer().load()`, `.emit(...)`), and `VideoView` is a view with test ID `native-video`.
jest.mock(
  'react-native-video',
  () => require('./jest/fakeVideo').fakeVideoModule,
);
beforeEach(() => require('./jest/fakeVideo').resetFakeVideo());

// Mock @swmansion/react-native-bottom-sheet
jest.mock('@swmansion/react-native-bottom-sheet', () => {
  const ReactActual = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');

  const BottomSheetProvider = ({ children }: { children?: React.ReactNode }) =>
    ReactActual.createElement(
      View,
      { testID: 'bottom-sheet-provider' },
      children,
    );

  const ModalBottomSheet = ({
    children,
    surface,
    index,
    ...props
  }: {
    children?: React.ReactNode;
    surface?: React.ReactNode;
    index: number;
    [key: string]: unknown;
  }) => {
    if (index <= 0) return null;
    return ReactActual.createElement(
      View,
      {
        ...props,
        index,
        testID: (props.testID as string) || 'modal-bottom-sheet',
      },
      surface,
      children,
    );
  };

  const BottomSheet = ({
    children,
    ...props
  }: {
    children?: React.ReactNode;
    [key: string]: unknown;
  }) => ReactActual.createElement(View, props, children);

  return {
    __esModule: true,
    BottomSheetProvider,
    ModalBottomSheet,
    BottomSheet,
  };
});

// An English device, whatever the machine's locale: the toolkit turns on subtitles in the device's language
jest.mock('./src/tracks/language', () => ({
  ...jest.requireActual('./src/tracks/language'),
  DEVICE_LANGUAGE: 'en',
}));

jest.mock('./src/NativeVideoToolkit', () => {
  const module = {
    enterFullscreen: jest.fn(async () => true),
    exitFullscreen: jest.fn(async () => true),
    isFullscreen: jest.fn(async () => false),
    isPictureInPictureSupported: jest.fn(() => false),
  };
  return { __esModule: true, NativeVideoToolkit: module, default: module };
});

// Only what the toolkit calls
jest.mock('react-native-orientation-director', () => ({
  __esModule: true,
  default: {
    lockTo: jest.fn(),
    unlock: jest.fn(),
    isLockableOrientation: jest.fn(() => true),
  },
  Orientation: { portrait: 1, landscape: 5 },
}));
