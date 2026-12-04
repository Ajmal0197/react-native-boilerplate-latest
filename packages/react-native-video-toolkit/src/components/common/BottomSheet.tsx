import React, {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { ModalBottomSheet } from '@swmansion/react-native-bottom-sheet';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutRight,
} from 'react-native-reanimated';
import { PlatformUtils, webSafeAnimation } from '../../utils/platform';

/** Bottom sheets stop growing at 640 wide on large screens (Material guidance). */
const SHEET_MAX_WIDTH = 640;

/** On TV the sheet becomes a right-hand side panel taking about a third of the screen. */
const TV_PANEL_WIDTH_RATIO = 0.33;
const TV_PANEL_MIN_WIDTH = 320;
const TV_PANEL_MAX_WIDTH = 600;

interface BottomSheetContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BottomSheetContext = createContext<BottomSheetContextValue>({
  open: false,
  onOpenChange: () => {},
});

/**
 * Provides access to the bottom sheet root context (open state and setter).
 */
export const useBottomSheetContext = (): BottomSheetContextValue =>
  useContext(BottomSheetContext);

interface BottomSheetRootProps {
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface BottomSheetTriggerProps {
  children: ReactNode;
  asChild?: boolean;
}

interface BottomSheetPortalProps {
  children: ReactNode;
  hostName?: string;
  forceMount?: true | undefined;
}

interface BottomSheetOverlayProps {
  style?: StyleProp<ViewStyle>;
  closeOnPress?: boolean;
  forceMount?: true | undefined;
}

interface BottomSheetContentProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  showGrabber?: boolean;
  forceMount?: true | undefined;
  /**
   * Accessible title for the sheet.
   */
  title?: string;
  /**
   * Optional accessible description for the sheet.
   */
  description?: string;
}

interface BottomSheetCloseProps {
  children: ReactNode;
  asChild?: boolean;
}

/**
 * Root component that manages the bottom sheet's open/close state.
 */
const BottomSheetRoot = ({
  children,
  open = false,
  onOpenChange,
}: BottomSheetRootProps): ReactElement => {
  const value = useMemo<BottomSheetContextValue>(
    () => ({
      open,
      onOpenChange: next => onOpenChange?.(next),
    }),
    [open, onOpenChange],
  );
  return (
    <BottomSheetContext.Provider value={value}>
      {children}
    </BottomSheetContext.Provider>
  );
};

/**
 * Trigger element that opens the bottom sheet.
 */
const BottomSheetTrigger = ({
  children,
  asChild = true,
}: BottomSheetTriggerProps): ReactElement => {
  const { onOpenChange } = useBottomSheetContext();
  if (asChild && isValidElement<{ onPress?: () => void }>(children)) {
    const childOnPress = children.props.onPress;
    return cloneElement(children, {
      onPress: () => {
        childOnPress?.();
        onOpenChange(true);
      },
    });
  }
  return <Pressable onPress={() => onOpenChange(true)}>{children}</Pressable>;
};

/**
 * Portal wrapper that mounts the sheet content while `open` is true (or `forceMount` is set).
 */
const BottomSheetPortal = ({
  children,
  forceMount,
}: BottomSheetPortalProps): ReactNode => {
  const { open } = useBottomSheetContext();
  if (!open && !forceMount) {
    return null;
  }
  return children;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Dimmed backdrop behind the TV side panel. On mobile and web, `ModalBottomSheet` draws its own
 * hardware-accelerated scrim directly.
 */
const BottomSheetOverlay = ({
  style,
  closeOnPress = true,
}: BottomSheetOverlayProps): ReactElement | null => {
  const { onOpenChange } = useBottomSheetContext();
  if (!PlatformUtils.isTV()) {
    return null;
  }

  return (
    <AnimatedPressable
      onPress={closeOnPress ? () => onOpenChange(false) : undefined}
      entering={webSafeAnimation(FadeIn.duration(200))}
      exiting={webSafeAnimation(FadeOut.duration(200))}
      style={[styles.overlay, style]}
    />
  );
};

/**
 * Sheet container that slides into view.
 *
 * On phones, tablets and web it renders `@swmansion/react-native-bottom-sheet`'s `ModalBottomSheet`
 * (`windowOverlay` + responsive `maxWidth`). On TV it renders a Reanimated full-height side panel on
 * the right edge.
 */
const BottomSheetContent = ({
  children,
  style,
  showGrabber = true,
  title = 'Menu',
}: BottomSheetContentProps): ReactElement => {
  const { open, onOpenChange } = useBottomSheetContext();
  const { width, height } = useWindowDimensions();
  const isTV = PlatformUtils.isTV();

  if (isTV) {
    const panelWidth = Math.min(
      TV_PANEL_MAX_WIDTH,
      Math.max(TV_PANEL_MIN_WIDTH, width * TV_PANEL_WIDTH_RATIO),
    );
    return (
      <View
        style={styles.panelWrapper}
        pointerEvents="box-none"
        accessibilityLabel={title}
      >
        <Animated.View
          entering={webSafeAnimation(SlideInRight.duration(300))}
          exiting={webSafeAnimation(SlideOutRight.duration(250))}
          style={[styles.panel, { width: panelWidth }, style]}
        >
          {children}
        </Animated.View>
      </View>
    );
  }

  const flattened = StyleSheet.flatten(style) ?? {};
  const { backgroundColor = '#1C1C1E', ...contentStyle } = flattened;
  const maxWidth = Math.min(SHEET_MAX_WIDTH, width, height);

  return (
    <ModalBottomSheet
      index={open ? 1 : 0}
      detents={[0, 'content']}
      windowOverlay
      animateIn
      maxWidth={maxWidth}
      scrimColor="rgba(0, 0, 0, 0.5)"
      scrimAccessibilityLabel={`Dismiss ${title}`}
      surface={<View style={[StyleSheet.absoluteFill, { backgroundColor }]} />}
      surfaceStyle={styles.sheetSurface}
      onCloseRequest={() => onOpenChange(false)}
      onIndexChange={nextIndex => {
        if (nextIndex === 0 && open) {
          onOpenChange(false);
        }
      }}
    >
      <View style={[styles.sheetBody, contentStyle]}>
        {showGrabber && <View style={styles.grabber} />}
        {children}
      </View>
    </ModalBottomSheet>
  );
};

/**
 * Close button wrapper that dismisses the sheet.
 */
const BottomSheetClose = ({
  children,
  asChild = true,
}: BottomSheetCloseProps): ReactElement => {
  const { onOpenChange } = useBottomSheetContext();
  if (asChild && isValidElement<{ onPress?: () => void }>(children)) {
    const childOnPress = children.props.onPress;
    return cloneElement(children, {
      onPress: () => {
        childOnPress?.();
        onOpenChange(false);
      },
    });
  }
  return <Pressable onPress={() => onOpenChange(false)}>{children}</Pressable>;
};

export {
  BottomSheetRoot,
  BottomSheetTrigger,
  BottomSheetPortal,
  BottomSheetOverlay,
  BottomSheetContent,
  BottomSheetClose,
};

export type {
  BottomSheetRootProps,
  BottomSheetTriggerProps,
  BottomSheetPortalProps,
  BottomSheetOverlayProps,
  BottomSheetContentProps,
  BottomSheetCloseProps,
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheetSurface: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: -2 },
    shadowRadius: 12,
    elevation: 12,
  },
  sheetBody: {
    width: '100%',
    paddingTop: 8,
  },
  panelWrapper: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  panel: {
    height: '100%',
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    paddingVertical: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: -2, height: 0 },
    shadowRadius: 16,
    elevation: 16,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    marginBottom: 8,
  },
});
