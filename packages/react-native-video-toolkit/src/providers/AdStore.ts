import type {
  AdBreak,
  AdErrorPayload,
  AdEventPayload,
  AdProgressPayload,
  AdStateSnapshot,
  ProgressBarSegment,
} from '../types';
import { createContext, useContext, useRef, useSyncExternalStore } from 'react';
import { makeMutable, type SharedValue } from 'react-native-reanimated';

export interface AdCallbacks {
  onAdStart?: (data: AdEventPayload) => void;
  onAdEnd?: (data: AdEventPayload) => void;
  onAdSkip?: (data: AdEventPayload) => void;
  onAdProgress?: (data: AdProgressPayload) => void;
  onAdError?: (data: AdErrorPayload) => void;
  onAdClick?: (data: AdEventPayload) => void;
  onPostrollPodComplete?: () => void;
}

export interface AdStore {
  getSnapshot: () => AdStateSnapshot;
  subscribe: (listener: () => void) => () => void;
  shared: {
    currentTime: SharedValue<number>;
    duration: SharedValue<number>;
  };
  setCallbacks: (callbacks: AdCallbacks) => void;
  syncSource: (
    sourceKey: string,
    breaks: AdBreak[] | undefined,
    initialPosition: number | undefined,
    autoPlay: boolean,
  ) => void;
  startAdBreaks: (
    breaks: AdBreak[],
    resumeAt: number | null,
    shouldResumePlaying: boolean,
  ) => boolean;
  triggerAdBreak: (
    breakId: string,
    resumeAt: number | null,
    shouldResumePlaying: boolean,
  ) => boolean;
  checkMidroll: (contentTime: number, isPlaying: boolean) => boolean;
  startPostrollIfNeeded: () => boolean;
  reportProgress: (currentTime: number, duration: number) => void;
  finishCurrentAd: (
    reason: 'end' | 'skip' | 'error',
    error?: unknown,
  ) => boolean;
  consumeResumeState: () => { time: number | null; shouldPlay: boolean };
  consumePostrollRemount: () => boolean;
  consumePostrollLoad: () => boolean;
  notifyAdClick: () => { ad: AdBreak; handled: boolean } | null;
}

const placementOrder = (at: AdBreak['at']): number => {
  if (at === 'preroll') return -1;
  if (at === 'postroll') return Number.MAX_SAFE_INTEGER;
  return at;
};

const normalizeBreaks = (breaks: AdBreak[] | undefined): AdBreak[] => {
  if (!breaks?.length) return [];
  return [...breaks].sort(
    (a, b) => placementOrder(a.at) - placementOrder(b.at),
  );
};

const areSameBreaks = (a: AdBreak[], b: AdBreak[]): boolean =>
  a.length === b.length &&
  a.every((item, index) => {
    const other = b[index]!;
    return (
      item.id === other.id &&
      item.at === other.at &&
      item.skipAfter === other.skipAfter &&
      item.title === other.title &&
      item.clickThroughUrl === other.clickThroughUrl &&
      JSON.stringify(item.source) === JSON.stringify(other.source)
    );
  });

const computeSkipFlags = (
  ad: AdBreak,
  currentTime: number,
): { canSkip: boolean; skipCountdown: number } => {
  if (ad.skipAfter === undefined || ad.skipAfter < 0) {
    return { canSkip: false, skipCountdown: 0 };
  }
  const canSkip = currentTime >= ad.skipAfter;
  const skipCountdown = canSkip
    ? 0
    : Math.max(0, Math.ceil(ad.skipAfter - currentTime));
  return { canSkip, skipCountdown };
};

/**
 * Converts numeric mid-roll ad breaks into `ProgressBar` cue markers.
 */
export const buildAdSegments = (
  breaks: readonly AdBreak[] | undefined,
): ProgressBarSegment[] => {
  if (!breaks?.length) return [];
  const cues: ProgressBarSegment[] = [];
  for (const item of breaks) {
    if (
      typeof item.at === 'number' &&
      Number.isFinite(item.at) &&
      item.at >= 0
    ) {
      cues.push({
        start: item.at,
        end: item.at + 2,
        kind: 'ad',
      });
    }
  }
  return cues;
};

/** @internal */
export function createAdStore(): AdStore {
  let snapshot: AdStateSnapshot = {
    isPlayingAd: false,
    activeAd: null,
    adCurrentTime: 0,
    adDuration: 0,
    canSkip: false,
    skipCountdown: 0,
    activeBreakIndex: 0,
    activeBreakTotal: 0,
    completedAdIds: [],
    breaks: [],
  };
  let sourceKey: string | null = null;
  let queue: AdBreak[] = [];
  let resumeContentTime: number | null = null;
  let resumePlaying = true;
  let postrollPending = false;
  let postrollRemount = false;
  let postrollLoad = false;
  let callbacks: AdCallbacks = {};

  const listeners = new Set<() => void>();
  const shared = {
    currentTime: makeMutable(0),
    duration: makeMutable(0),
  };

  const publish = (next: AdStateSnapshot) => {
    snapshot = next;
    listeners.forEach(listener => listener());
  };

  const startPod = (
    pod: AdBreak[],
    resumeAt: number | null,
    shouldResumePlaying: boolean,
    extraCompleted: string[] = snapshot.completedAdIds,
    nextBreaks: AdBreak[] = snapshot.breaks,
  ): boolean => {
    const first = pod[0];
    if (!first) return false;
    queue = pod.slice(1);
    resumeContentTime = resumeAt;
    resumePlaying = shouldResumePlaying;
    const duration = first.duration ?? 0;
    const { canSkip, skipCountdown } = computeSkipFlags(first, 0);
    shared.currentTime.value = 0;
    shared.duration.value = duration;

    publish({
      isPlayingAd: true,
      activeAd: first,
      adCurrentTime: 0,
      adDuration: duration,
      canSkip,
      skipCountdown,
      activeBreakIndex: 1,
      activeBreakTotal: pod.length,
      completedAdIds: extraCompleted,
      breaks: nextBreaks,
    });
    callbacks.onAdStart?.({
      ad: first,
      index: 1,
      total: pod.length,
    });
    return true;
  };

  const finishCurrentAd = (
    reason: 'end' | 'skip' | 'error',
    error?: unknown,
  ): boolean => {
    const finished = snapshot.activeAd;
    if (!snapshot.isPlayingAd || !finished) return false;
    if (reason === 'skip' && !snapshot.canSkip) return false;

    const index = snapshot.activeBreakIndex;
    const total = snapshot.activeBreakTotal;
    const nextCompleted = snapshot.completedAdIds.includes(finished.id)
      ? snapshot.completedAdIds
      : [...snapshot.completedAdIds, finished.id];

    const payload: AdEventPayload = { ad: finished, index, total };
    if (reason === 'end') callbacks.onAdEnd?.(payload);
    else if (reason === 'skip') callbacks.onAdSkip?.(payload);
    else callbacks.onAdError?.({ ...payload, error });

    if (queue.length > 0) {
      const next = queue[0]!;
      queue = queue.slice(1);
      const duration = next.duration ?? 0;
      const { canSkip, skipCountdown } = computeSkipFlags(next, 0);
      shared.currentTime.value = 0;
      shared.duration.value = duration;
      publish({
        ...snapshot,
        isPlayingAd: true,
        activeAd: next,
        adCurrentTime: 0,
        adDuration: duration,
        canSkip,
        skipCountdown,
        activeBreakIndex: index + 1,
        completedAdIds: nextCompleted,
      });
      callbacks.onAdStart?.({
        ad: next,
        index: index + 1,
        total,
      });
      return true;
    }

    const wasPostroll = postrollPending || finished.at === 'postroll';
    postrollPending = false;
    postrollRemount = wasPostroll;
    postrollLoad = wasPostroll;
    shared.currentTime.value = 0;
    shared.duration.value = 0;

    publish({
      ...snapshot,
      isPlayingAd: false,
      activeAd: null,
      adCurrentTime: 0,
      adDuration: 0,
      canSkip: false,
      skipCountdown: 0,
      activeBreakIndex: 0,
      activeBreakTotal: 0,
      completedAdIds: nextCompleted,
    });

    if (wasPostroll) {
      callbacks.onPostrollPodComplete?.();
    }
    return true;
  };

  return {
    getSnapshot: () => snapshot,
    shared,
    subscribe: listener => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setCallbacks: next => {
      callbacks = next;
    },
    syncSource: (nextKey, breaks, initialPosition, autoPlay) => {
      const normalized = normalizeBreaks(breaks);
      if (nextKey !== sourceKey) {
        sourceKey = nextKey;
        queue = [];
        resumeContentTime = null;
        resumePlaying = autoPlay;
        postrollPending = false;
        postrollRemount = false;
        postrollLoad = false;

        const bypassed =
          initialPosition !== undefined && initialPosition > 0
            ? normalized
                .filter(
                  item =>
                    typeof item.at === 'number' && item.at < initialPosition,
                )
                .map(item => item.id)
            : [];
        const prerolls = normalized.filter(item => item.at === 'preroll');

        if (prerolls.length > 0) {
          startPod(
            prerolls,
            initialPosition ?? null,
            autoPlay,
            bypassed,
            normalized,
          );
          return;
        }

        shared.currentTime.value = 0;
        shared.duration.value = 0;
        publish({
          isPlayingAd: false,
          activeAd: null,
          adCurrentTime: 0,
          adDuration: 0,
          canSkip: false,
          skipCountdown: 0,
          activeBreakIndex: 0,
          activeBreakTotal: 0,
          completedAdIds: bypassed,
          breaks: normalized,
        });
        return;
      }

      if (!areSameBreaks(normalized, snapshot.breaks)) {
        const activeRemoved =
          snapshot.activeAd &&
          !normalized.some(item => item.id === snapshot.activeAd!.id);
        publish({
          ...snapshot,
          breaks: normalized,
        });
        if (activeRemoved) {
          queue = [];
          finishCurrentAd('error', new Error('Ad break removed'));
        }
      }
    },
    startAdBreaks: (breaks, resumeAt, shouldResumePlaying) =>
      startPod(breaks, resumeAt, shouldResumePlaying),
    triggerAdBreak: (breakId, resumeAt, shouldResumePlaying) => {
      const target = snapshot.breaks.find(item => item.id === breakId);
      if (!target) return false;
      return startPod(
        [target],
        resumeAt,
        shouldResumePlaying,
        snapshot.completedAdIds.filter(id => id !== breakId),
        snapshot.breaks,
      );
    },
    checkMidroll: (contentTime, isPlaying) => {
      if (snapshot.isPlayingAd || !snapshot.breaks.length) return false;
      const completedSet = new Set(snapshot.completedAdIds);
      const due = snapshot.breaks.filter(
        item =>
          typeof item.at === 'number' &&
          item.at <= contentTime &&
          !completedSet.has(item.id),
      );
      if (!due.length) return false;

      const targetAt = due[due.length - 1]!.at as number;
      const pod = due.filter(item => item.at === targetAt);
      const bypassedEarlierIds = due
        .filter(item => item.at !== targetAt)
        .map(item => item.id);
      const nextCompleted = bypassedEarlierIds.length
        ? [...snapshot.completedAdIds, ...bypassedEarlierIds]
        : snapshot.completedAdIds;

      return startPod(
        pod,
        contentTime,
        isPlaying,
        nextCompleted,
        snapshot.breaks,
      );
    },
    startPostrollIfNeeded: () => {
      if (snapshot.isPlayingAd) return false;
      const completedSet = new Set(snapshot.completedAdIds);
      const postrolls = snapshot.breaks.filter(
        item => item.at === 'postroll' && !completedSet.has(item.id),
      );
      if (!postrolls.length) return false;
      postrollPending = true;
      return startPod(
        postrolls,
        null,
        true,
        snapshot.completedAdIds,
        snapshot.breaks,
      );
    },
    reportProgress: (currentTime, duration) => {
      const ad = snapshot.activeAd;
      if (!snapshot.isPlayingAd || !ad) return;
      const safeDuration =
        Number.isFinite(duration) && duration > 0
          ? duration
          : (ad.duration ?? 0);
      shared.currentTime.value = currentTime;
      shared.duration.value = safeDuration;
      callbacks.onAdProgress?.({
        ad,
        currentTime,
        duration: safeDuration,
      });

      const { canSkip, skipCountdown } = computeSkipFlags(ad, currentTime);
      const wholeChanged =
        Math.floor(currentTime) !== Math.floor(snapshot.adCurrentTime) ||
        Math.floor(safeDuration) !== Math.floor(snapshot.adDuration);

      if (
        wholeChanged ||
        canSkip !== snapshot.canSkip ||
        skipCountdown !== snapshot.skipCountdown
      ) {
        publish({
          ...snapshot,
          adCurrentTime: currentTime,
          adDuration: safeDuration,
          canSkip,
          skipCountdown,
        });
      }
    },
    finishCurrentAd,
    consumeResumeState: () => {
      const time = resumeContentTime;
      const shouldPlay = resumePlaying;
      resumeContentTime = null;
      return { time, shouldPlay };
    },
    consumePostrollRemount: () => {
      const value = postrollRemount;
      postrollRemount = false;
      return value;
    },
    consumePostrollLoad: () => {
      const value = postrollLoad;
      postrollLoad = false;
      return value;
    },
    notifyAdClick: () => {
      const ad = snapshot.activeAd;
      if (!snapshot.isPlayingAd || !ad) return null;
      const handled = Boolean(callbacks.onAdClick);
      callbacks.onAdClick?.({
        ad,
        index: snapshot.activeBreakIndex,
        total: snapshot.activeBreakTotal,
      });
      return { ad, handled };
    },
  };
}

/** @internal */
export const AdStoreContext = createContext<AdStore | undefined>(undefined);

/** @internal */
export const useAdStore = (): AdStore => {
  const store = useContext(AdStoreContext);
  if (store === undefined) {
    throw new Error('This hook must be used within a VideoProvider');
  }
  return store;
};

/**
 * Subscribes to a selected slice of `AdStore` state without re-rendering when other fields change.
 */
export const useAdSelector = <T>(
  select: (snapshot: AdStateSnapshot) => T,
): T => {
  const store = useAdStore();
  const prevRef = useRef<{ value: T } | null>(null);
  const getSelection = () => {
    const next = select(store.getSnapshot());
    if (prevRef.current && Object.is(prevRef.current.value, next)) {
      return prevRef.current.value;
    }
    prevRef.current = { value: next };
    return next;
  };
  return useSyncExternalStore(store.subscribe, getSelection, getSelection);
};
