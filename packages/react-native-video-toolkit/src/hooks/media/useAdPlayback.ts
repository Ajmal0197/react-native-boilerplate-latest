import type { AdBreak } from '../../types';
import { useCallback } from 'react';
import { useAdSelector, useAdStore } from '../../providers/AdStore';
import { usePlayerCommands } from '../../providers/PlayerCommands';

export interface UseAdPlaybackReturn {
  /** Whether an ad break is currently playing on the player surface. */
  isPlayingAd: boolean;
  /** The active ad break, or `null` during main content playback. */
  activeAd: AdBreak | null;
  /** Elapsed time within the active ad in whole seconds. */
  adCurrentTime: number;
  /** Duration of the active ad in seconds. */
  adDuration: number;
  /** Whether the active ad can currently be skipped. */
  canSkip: boolean;
  /** Seconds remaining until the Skip Ad button unlocks (`0` once skippable or unskippable). */
  skipCountdown: number;
  /** 1-based index of the current ad inside its pod (`0` when idle). */
  activeBreakIndex: number;
  /** Total number of ads in the current pod (`0` when idle). */
  activeBreakTotal: number;
  /** Skips the current ad if `canSkip` is `true`. */
  skipAd: () => boolean;
  /** Triggers a scheduled ad break immediately by id. */
  triggerAdBreak: (breakId: string) => boolean;
}

/**
 * Exposes active client-side ad break state and skip/trigger controls.
 */
export const useAdPlayback = (): UseAdPlaybackReturn => {
  useAdStore();
  const isPlayingAd = useAdSelector(state => state.isPlayingAd);
  const activeAd = useAdSelector(state => state.activeAd);
  const adCurrentTime = useAdSelector(state => state.adCurrentTime);
  const adDuration = useAdSelector(state => state.adDuration);
  const canSkip = useAdSelector(state => state.canSkip);
  const skipCountdown = useAdSelector(state => state.skipCountdown);
  const activeBreakIndex = useAdSelector(state => state.activeBreakIndex);
  const activeBreakTotal = useAdSelector(state => state.activeBreakTotal);
  const { skipAd, triggerAdBreak } = usePlayerCommands();

  const handleSkip = useCallback(() => skipAd(), [skipAd]);
  const handleTrigger = useCallback(
    (breakId: string) => triggerAdBreak(breakId),
    [triggerAdBreak],
  );

  return {
    isPlayingAd,
    activeAd,
    adCurrentTime,
    adDuration,
    canSkip,
    skipCountdown,
    activeBreakIndex,
    activeBreakTotal,
    skipAd: handleSkip,
    triggerAdBreak: handleTrigger,
  };
};
