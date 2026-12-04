import type { ProgressBarSegment, SliderProps } from '../../types';
import { useCallback, useMemo, type ReactElement } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { webDependencies } from '../../utils/platform';

/**
 * Props for {@link SliderView}: the slider props, with the value and the buffered value as shared
 * values so playback updates stay on the UI thread without React re-renders.
 * @internal
 */
export interface SliderViewProps extends Omit<
  SliderProps,
  'variant' | 'value' | 'bufferedValue'
> {
  progress: SharedValue<number>;
  cache?: SharedValue<number>;
}

const clampValue = (val: number, min: number, max: number): number => {
  'worklet';
  if (max <= min) return min;
  return Math.min(Math.max(val, min), max);
};

const toRatio = (val: number, min: number, max: number): number => {
  'worklet';
  const range = max - min;
  if (range <= 0) return 0;
  return Math.min(Math.max((val - min) / range, 0), 1);
};

/**
 * Normalized segment markers for the progress track.
 */
const buildSegmentMarks = (
  segments: ProgressBarSegment[] | undefined,
  minimumValue: number,
  maximumValue: number,
): Array<{
  left: number;
  width: number;
  kind?: ProgressBarSegment['kind'];
}> => {
  const range = maximumValue - minimumValue;
  if (!segments?.length || range <= 0) return [];
  const percent = (time: number) =>
    ((Math.min(Math.max(time, minimumValue), maximumValue) - minimumValue) /
      range) *
    100;
  return segments
    .map(({ start, end, kind }) => ({
      left: percent(start),
      width: percent(end) - percent(start),
      kind,
    }))
    .filter(({ width }) => width > 0);
};

/**
 * The default slider's UI-thread view, built directly on Reanimated 4 + Gesture Handler 3 + Worklets.
 * @internal
 */
export const SliderView = ({
  progress,
  cache,
  minimumValue,
  maximumValue,
  onValueChange,
  onSlidingStart,
  onSlidingComplete,
  height,
  thumbWidth,
  width,
  colors,
  segments,
}: SliderViewProps): ReactElement => {
  const trackWidth = useSharedValue(width ?? 0);
  const isScrubbing = useSharedValue(false);
  const scrubProgress = useSharedValue(0);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      trackWidth.value = event.nativeEvent.layout.width;
    },
    [trackWidth],
  );

  const handleSlidingStart = useCallback(() => {
    onSlidingStart?.();
  }, [onSlidingStart]);

  const handleValueChange = useCallback(
    (val: number) => {
      onValueChange(val);
    },
    [onValueChange],
  );

  const handleSlidingComplete = useCallback(
    (val: number) => {
      onSlidingComplete?.(val);
    },
    [onSlidingComplete],
  );

  const computeValueFromX = (x: number): number => {
    'worklet';
    const w = trackWidth.value;
    if (w <= 0 || maximumValue <= minimumValue) return minimumValue;
    const usable = Math.max(1, w - thumbWidth);
    const ratio = Math.min(Math.max((x - thumbWidth / 2) / usable, 0), 1);
    return minimumValue + ratio * (maximumValue - minimumValue);
  };

  const panConfig = useMemo(
    () => ({
      activeOffsetX: [-2, 2] as [number, number],
      onActivate: (event: { x: number }) => {
        'worklet';
        isScrubbing.value = true;
        const val = clampValue(
          computeValueFromX(event.x),
          minimumValue,
          maximumValue,
        );
        scrubProgress.value = val;
        scheduleOnRN(handleSlidingStart);
        scheduleOnRN(handleValueChange, val);
      },
      onUpdate: (event: { x: number }) => {
        'worklet';
        const val = clampValue(
          computeValueFromX(event.x),
          minimumValue,
          maximumValue,
        );
        scrubProgress.value = val;
        scheduleOnRN(handleValueChange, val);
      },
      onDeactivate: (event: { x: number }) => {
        'worklet';
        const val = clampValue(
          computeValueFromX(event.x),
          minimumValue,
          maximumValue,
        );
        isScrubbing.value = false;
        scrubProgress.value = val;
        scheduleOnRN(handleSlidingComplete, val);
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      minimumValue,
      maximumValue,
      thumbWidth,
      handleSlidingStart,
      handleValueChange,
      handleSlidingComplete,
    ],
  );

  const tapConfig = useMemo(
    () => ({
      maxDuration: 300,
      maxDistance: 8,
      onDeactivate: (event: { x: number }) => {
        'worklet';
        const val = clampValue(
          computeValueFromX(event.x),
          minimumValue,
          maximumValue,
        );
        scrubProgress.value = val;
        scheduleOnRN(handleSlidingStart);
        scheduleOnRN(handleValueChange, val);
        scheduleOnRN(handleSlidingComplete, val);
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      minimumValue,
      maximumValue,
      thumbWidth,
      handleSlidingStart,
      handleValueChange,
      handleSlidingComplete,
    ],
  );

  const panGesture = usePanGesture(panConfig);
  const tapGesture = useTapGesture(tapConfig);
  const composedGesture = useCompetingGestures(panGesture, tapGesture);

  const activeFillStyle = useAnimatedStyle(() => {
    const val = isScrubbing.value ? scrubProgress.value : progress.value;
    const ratio = toRatio(val, minimumValue, maximumValue);
    return {
      width: `${ratio * 100}%`,
    };
  });

  const cacheFillStyle = useAnimatedStyle(() => {
    const ratio = cache ? toRatio(cache.value, minimumValue, maximumValue) : 0;
    return {
      width: `${ratio * 100}%`,
    };
  });

  const thumbStyle = useAnimatedStyle(() => {
    const val = isScrubbing.value ? scrubProgress.value : progress.value;
    const ratio = toRatio(val, minimumValue, maximumValue);
    const usable = Math.max(0, trackWidth.value - thumbWidth);
    return {
      transform: [{ translateX: ratio * usable }],
    };
  });

  const segmentMarks = useMemo(
    () => buildSegmentMarks(segments, minimumValue, maximumValue),
    [segments, minimumValue, maximumValue],
  );

  const hitHeight = Math.max(height + 16, thumbWidth + 12, 28);
  const radius = height / 2;

  return (
    <GestureDetector gesture={composedGesture}>
      <View
        onLayout={handleLayout}
        style={[
          styles.touchArea,
          { height: hitHeight },
          width !== undefined ? { width } : styles.flexWidth,
        ]}
      >
        <View
          style={[
            styles.track,
            { height, borderRadius: radius, backgroundColor: colors.inactive },
          ]}
        >
          {cache ? (
            <Animated.View
              style={[
                styles.fill,
                {
                  height,
                  borderRadius: radius,
                  backgroundColor: colors.buffered ?? colors.inactive,
                },
                cacheFillStyle,
              ]}
            />
          ) : null}
          {segmentMarks.length > 0 ? (
            <View style={styles.segments}>
              {segmentMarks.map(({ left, width: markWidth, kind }, index) => (
                <View
                  key={index}
                  style={[
                    styles.segment,
                    {
                      left: `${left}%`,
                      width: `${markWidth}%`,
                      backgroundColor:
                        kind === 'ad'
                          ? (colors.adSegment ?? colors.segment ?? '#F5C518')
                          : colors.segment,
                    },
                  ]}
                />
              ))}
            </View>
          ) : null}
          <Animated.View
            style={[
              styles.fill,
              { height, borderRadius: radius, backgroundColor: colors.active },
              activeFillStyle,
            ]}
          />
        </View>
        {thumbWidth > 0 ? (
          <Animated.View
            style={[
              styles.thumb,
              {
                width: thumbWidth,
                height: thumbWidth,
                borderRadius: thumbWidth / 2,
                backgroundColor: colors.thumb,
                top: (hitHeight - thumbWidth) / 2,
              },
              thumbStyle,
            ]}
          />
        ) : null}
      </View>
    </GestureDetector>
  );
};

/**
 * The toolkit's default `Slider`, driven by Reanimated 4 + Gesture Handler 3 + Worklets.
 *
 * @param {SliderProps} props - The props for the slider.
 * @returns {React.ReactElement} The slider component.
 */
export const DefaultSlider = ({
  value,
  bufferedValue,
  variant: _variant,
  ...rest
}: SliderProps): ReactElement => {
  const progress = useDerivedValue(() => value, webDependencies([value]));
  const cache = useDerivedValue(
    () => bufferedValue ?? 0,
    webDependencies([bufferedValue]),
  );

  return (
    <SliderView
      {...rest}
      progress={progress}
      cache={bufferedValue !== undefined ? cache : undefined}
    />
  );
};

const styles = StyleSheet.create({
  touchArea: {
    justifyContent: 'center',
    position: 'relative',
  },
  flexWidth: {
    width: '100%',
  },
  track: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  segments: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  segment: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  thumb: {
    position: 'absolute',
    left: 0,
  },
});
