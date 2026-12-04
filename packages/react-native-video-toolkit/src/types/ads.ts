import type { VideoPlayerSource } from './video';

/**
 * When an ad break plays relative to main content:
 * - `'preroll'`: before content starts
 * - `'postroll'`: after main content reaches its end, before `ended` / `UpNext`
 * - `number`: mid-roll cue position in seconds on the content timeline
 */
export type AdPlacement = 'preroll' | 'postroll' | number;

/**
 * A client-side ad break orchestrated on the player surface.
 */
export interface AdBreak {
  /** Unique identifier for this break (used to track completion across swaps). */
  id: string;
  /** Video source for the ad clip (URI string, `require()`, or `VideoConfig`). */
  source: VideoPlayerSource;
  /** When the break triggers (`'preroll'`, `'postroll'`, or mid-roll seconds). */
  at: AdPlacement;
  /**
   * Seconds into the ad before Skip Ad becomes interactive.
   * `0` enables Skip immediately; omit or pass a negative number for an unskippable ad.
   */
  skipAfter?: number;
  /** Optional fallback duration in seconds before metadata loads. */
  duration?: number;
  /** Optional advertiser or campaign label shown in `AdOverlay`. */
  title?: string;
  /** Optional URL opened (or forwarded to `events.onAdClick`) when the viewer taps Learn more. */
  clickThroughUrl?: string;
}

/**
 * Payload emitted for ad break lifecycle callbacks (`onAdStart`, `onAdEnd`, `onAdSkip`, `onAdClick`).
 */
export interface AdEventPayload {
  ad: AdBreak;
  /** 1-based position within the current ad pod. */
  index: number;
  /** Number of ads in the current ad pod. */
  total: number;
}

/**
 * Payload emitted as an ad advances.
 */
export interface AdProgressPayload {
  ad: AdBreak;
  currentTime: number;
  duration: number;
}

/**
 * Payload emitted when an ad source fails to play; the player automatically fails over to the next
 * ad or resumes main content.
 */
export interface AdErrorPayload extends AdEventPayload {
  error: unknown;
}

/**
 * Snapshot exposed by `AdStore` and `useAdPlayback()`.
 */
export interface AdStateSnapshot {
  isPlayingAd: boolean;
  activeAd: AdBreak | null;
  adCurrentTime: number;
  adDuration: number;
  canSkip: boolean;
  skipCountdown: number;
  activeBreakIndex: number;
  activeBreakTotal: number;
  completedAdIds: string[];
  breaks: AdBreak[];
}
