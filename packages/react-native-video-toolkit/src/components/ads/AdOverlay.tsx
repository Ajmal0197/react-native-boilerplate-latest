import React, { useCallback, type ReactNode } from 'react';
import {
  Linking,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useAdPlayback } from '../../hooks/media/useAdPlayback';
import { useVideoSelector } from '../../providers';
import { useAdStore } from '../../providers/AdStore';
import { usePlayerCommands } from '../../providers/PlayerCommands';
import { PlatformUtils } from '../../utils/platform';
import { useTestID } from '../../utils/testIDs';
import { BaseButton } from '../common/BaseButton';
import { PLAYER_LAYERS } from '../layers';

export interface AdOverlayProps {
  /** Custom label builder for the skip countdown / action button. */
  skipLabel?: string;
  countdownLabel?: (seconds: number) => string;
  learnMoreLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  testID?: string;
}

const IS_WEB = PlatformUtils.isWeb();

const formatAdTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.ceil(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Default overlay rendered while a client-side ad break is active: shows the Ad badge + remaining
 * time, a non-scrubbable progress bar, an optional Learn more action, and Skip countdown/button.
 */
export const AdOverlay = ({
  skipLabel = 'Skip Ad',
  countdownLabel = seconds => `Skip in ${seconds}s`,
  learnMoreLabel = 'Learn more',
  style,
  children,
  testID,
}: AdOverlayProps): React.ReactElement | null => {
  const overlayTestID = useTestID('ad-overlay', testID);
  const adStore = useAdStore();
  const {
    isPlayingAd,
    activeAd,
    adCurrentTime,
    adDuration,
    canSkip,
    skipCountdown,
    activeBreakIndex,
    activeBreakTotal,
    skipAd,
  } = useAdPlayback();
  const { setPlaying } = usePlayerCommands();
  const theme = useVideoSelector(state => state.theme);
  const accentColor = theme.colors.adSegment ?? '#F5C518';

  const progressFillStyle = useAnimatedStyle(() => {
    const duration = adStore.shared.duration.value;
    const current = adStore.shared.currentTime.value;
    const pct =
      duration > 0 ? Math.min(100, Math.max(0, (current / duration) * 100)) : 0;
    return { width: `${pct}%` };
  });

  const handleLearnMore = useCallback(() => {
    const result = adStore.notifyAdClick();
    if (result && !result.handled && result.ad.clickThroughUrl) {
      setPlaying(false);
      Linking.openURL(result.ad.clickThroughUrl).catch(() => {});
    }
  }, [adStore, setPlaying]);

  if (!isPlayingAd || !activeAd) return null;

  const remaining = Math.max(0, adDuration - adCurrentTime);
  const hasSkipRule =
    activeAd.skipAfter !== undefined && activeAd.skipAfter >= 0;
  const podPrefix =
    activeBreakTotal > 1
      ? `Ad ${activeBreakIndex} of ${activeBreakTotal}`
      : 'Ad';

  return (
    <View
      pointerEvents="box-none"
      testID={overlayTestID}
      style={[
        styles.container,
        IS_WEB && { zIndex: PLAYER_LAYERS.overlays },
        style,
      ]}
    >
      <View pointerEvents="box-none" style={styles.topRow}>
        <View
          testID={`${overlayTestID}-badge`}
          style={[
            styles.adBadge,
            { backgroundColor: theme.colors.badgeBackground },
          ]}
        >
          <View style={[styles.adPill, { backgroundColor: accentColor }]}>
            <Text style={styles.adPillText}>{podPrefix}</Text>
          </View>
          {adDuration > 0 ? (
            <Text
              style={[
                styles.metaText,
                { color: theme.colors.textMain, fontSize: theme.fontSizes.sm },
              ]}
            >
              {`· ${formatAdTime(remaining)}`}
            </Text>
          ) : null}
          {activeAd.title ? (
            <Text
              numberOfLines={1}
              style={[
                styles.titleText,
                {
                  color: theme.colors.textSecondary,
                  fontSize: theme.fontSizes.sm,
                },
              ]}
            >
              {activeAd.title}
            </Text>
          ) : null}
        </View>
      </View>

      {children}

      <View pointerEvents="box-none" style={styles.bottomRow}>
        {activeAd.clickThroughUrl ? (
          <BaseButton
            onTap={handleLearnMore}
            testID={`${overlayTestID}-learn-more`}
            accessibilityRole="button"
            accessibilityLabel={learnMoreLabel}
            style={[
              styles.learnMoreButton,
              {
                backgroundColor: theme.colors.badgeBackground,
                borderColor: theme.colors.textSecondary,
              },
            ]}
          >
            <Text
              style={[
                styles.buttonText,
                { color: theme.colors.textMain, fontSize: theme.fontSizes.sm },
              ]}
            >
              {learnMoreLabel}
            </Text>
          </BaseButton>
        ) : (
          <View />
        )}

        {hasSkipRule ? (
          canSkip ? (
            <BaseButton
              onTap={skipAd}
              testID={`${overlayTestID}-skip`}
              tvFocusTarget="skipAd"
              accessibilityRole="button"
              accessibilityLabel={skipLabel}
              style={[
                styles.skipButton,
                {
                  backgroundColor: theme.colors.badgeBackground,
                  borderColor: theme.colors.textMain,
                },
              ]}
            >
              <Text
                style={[
                  styles.skipText,
                  {
                    color: theme.colors.textMain,
                    fontSize: theme.fontSizes.md,
                  },
                ]}
              >
                {`${skipLabel} ›`}
              </Text>
            </BaseButton>
          ) : (
            <View
              testID={`${overlayTestID}-countdown`}
              style={[
                styles.countdownPill,
                {
                  backgroundColor: theme.colors.badgeBackground,
                  borderColor: theme.colors.textSecondary,
                },
              ]}
            >
              <Text
                style={[
                  styles.buttonText,
                  {
                    color: theme.colors.textMain,
                    fontSize: theme.fontSizes.sm,
                  },
                ]}
              >
                {countdownLabel(skipCountdown)}
              </Text>
            </View>
          )
        ) : null}
      </View>

      <View pointerEvents="none" style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            { backgroundColor: accentColor },
            progressFillStyle,
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
    paddingBottom: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 52,
  },
  adBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    maxWidth: '85%',
  },
  adPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  adPillText: {
    color: '#111111',
    fontSize: 11,
    fontWeight: '800',
  },
  metaText: {
    fontWeight: '600',
  },
  titleText: {
    flexShrink: 1,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 56,
  },
  learnMoreButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  skipButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 6,
    borderWidth: 1,
  },
  countdownPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  buttonText: {
    fontWeight: '600',
  },
  skipText: {
    fontWeight: '700',
  },
  progressTrack: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  progressFill: {
    height: '100%',
  },
});
