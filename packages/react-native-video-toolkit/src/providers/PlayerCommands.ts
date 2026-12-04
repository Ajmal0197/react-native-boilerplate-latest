import type { AdStore } from './AdStore';
import type { ControlsController } from './ControlsController';
import type { ProgressStore } from './ProgressStore';
import type { VideoPlayer, VideoViewRef } from 'react-native-video';
import { createContext, useContext } from 'react';
import {
  restoreAfterFullscreen,
  rotateForFullscreen,
} from '../fullscreen/orientation';
import {
  enterPlatformFullscreen,
  exitPlatformFullscreen,
} from '../fullscreen/platform';

interface CommandState {
  isPlaying: boolean;
  muted: boolean;
  duration: number;
  fullscreen: boolean;
  player: VideoPlayer | null;
  config: {
    enableScreenRotation: boolean;
    fullscreenMode: 'toolkit' | 'native';
    onEnterFullscreen?: () => void;
    onExitFullscreen?: () => void;
  };
}

type CommandAction =
  | { type: 'SET_PLAYING'; payload: boolean }
  | { type: 'SET_VOLUME'; payload: number }
  | { type: 'SET_MUTED'; payload: boolean }
  | { type: 'SET_PLAYBACK_RATE'; payload: number }
  | { type: 'SET_FULLSCREEN'; payload: boolean };

/** @internal */
interface PlayerCommandsOptions {
  getState: () => CommandState;
  dispatch: (action: CommandAction) => void;
  progress: ProgressStore;
  controls: ControlsController;
  ads?: AdStore;
}

/** The parts of the video view's handle the commands use. @internal */
export type PlayerView = Pick<
  VideoViewRef,
  | 'enterPictureInPicture'
  | 'exitPictureInPicture'
  | 'enterFullscreen'
  | 'exitFullscreen'
> & {
  canEnterPictureInPicture?: () => boolean;
};

/**
 * Creates a provider's player commands: everything that acts on playback. Hooks, gestures, the TV
 * remote and the fullscreen exits all go through these, so each action has one implementation.
 * Playing, the volume and the rate go to the store, which `VideoSurface` mirrors into the player;
 * a seek goes to the player. Showing the controls is part of a command where the viewer expects
 * them (mute, fullscreen); the controls controller already shows them when playback starts or stops.
 * @internal
 */
export const createPlayerCommands = ({
  getState,
  dispatch,
  progress,
  controls,
  ads,
}: PlayerCommandsOptions) => {
  let view: PlayerView | null = null;

  /** Calls the video view, which throws before its native view exists or after it unmounts. */
  const onView = (call: (current: PlayerView) => void) => {
    if (!view) return;
    try {
      call(view);
    } catch (error) {
      if (__DEV__)
        console.warn(
          '[react-native-video-toolkit] The video view could not do that:',
          error,
        );
    }
  };

  /** An unknown duration (0) doesn't clamp, or every early seek would go to 0. */
  const clampTime = (time: number) => {
    const { duration } = getState();
    return Math.max(0, duration > 0 ? Math.min(time, duration) : time);
  };

  /** Seeks the video and publishes the position. Blocked while an ad break is playing. */
  const seek = (time: number): boolean => {
    if (ads?.getSnapshot().isPlayingAd) return false;
    const { player } = getState();
    if (!player) return false;
    const target = clampTime(time);
    player.seekTo(target);
    progress.update({ currentTime: target });
    return true;
  };

  const setPlaying = (playing: boolean) =>
    dispatch({ type: 'SET_PLAYING', payload: playing });
  const setMuted = (muted: boolean) =>
    dispatch({ type: 'SET_MUTED', payload: muted });

  const isNative = () => getState().config.fullscreenMode === 'native';

  // In native fullscreen the view reports the change (`syncNativeFullscreen`), so these only ask it
  const enterFullscreen = async () => {
    const state = getState();
    if (state.fullscreen) return;
    if (isNative()) return onView(current => current.enterFullscreen());
    dispatch({ type: 'SET_FULLSCREEN', payload: true });
    controls.show();
    if (state.config.enableScreenRotation) rotateForFullscreen();
    enterPlatformFullscreen(state.player);
    state.config.onEnterFullscreen?.();
  };

  const exitFullscreen = async () => {
    const state = getState();
    if (!state.fullscreen) return;
    if (isNative()) return onView(current => current.exitFullscreen());
    dispatch({ type: 'SET_FULLSCREEN', payload: false });
    if (state.config.enableScreenRotation) restoreAfterFullscreen();
    exitPlatformFullscreen();
    state.config.onExitFullscreen?.();
    controls.show();
  };

  /**
   * The video view entered or left its native fullscreen, by a command or by the viewer (Back, a
   * swipe, Esc): the one place that updates the store for it. Only `VideoSurface` calls this.
   */
  const syncNativeFullscreen = (fullscreen: boolean) => {
    const { fullscreen: current, config } = getState();
    if (current === fullscreen) return;
    dispatch({ type: 'SET_FULLSCREEN', payload: fullscreen });
    if (fullscreen) config.onEnterFullscreen?.();
    else config.onExitFullscreen?.();
    controls.show();
  };

  return {
    clampTime,
    seek,
    /** Seeks by `seconds` from the published position, so quick repeats add up. */
    seekBy: (seconds: number) =>
      seek(progress.getSnapshot().currentTime + seconds),
    setPlaying,
    togglePlay: () => setPlaying(!getState().isPlaying),
    setVolume: (volume: number) =>
      dispatch({ type: 'SET_VOLUME', payload: volume }),
    setMuted,
    toggleMute: () => {
      setMuted(!getState().muted);
      controls.show();
    },
    setRate: (rate: number) =>
      dispatch({ type: 'SET_PLAYBACK_RATE', payload: rate }),
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen: () =>
      getState().fullscreen ? exitFullscreen() : enterFullscreen(),
    /**
     * The video view entered or left its native fullscreen, by a command or by the viewer (Back, a
     * swipe, Esc). Only `VideoSurface` calls this, with `fullscreenMode: 'native'`.
     */
    syncNativeFullscreen,
    /** Asks for picture-in-picture; skips native call when unsupported and lets the view's `onPictureInPictureChange` report start. */
    enterPictureInPicture: () =>
      onView(current => {
        if (
          current.canEnterPictureInPicture &&
          !current.canEnterPictureInPicture()
        ) {
          return;
        }
        current.enterPictureInPicture();
      }),
    exitPictureInPicture: () =>
      onView(current => current.exitPictureInPicture()),
    /** Skips the active ad break when its skip countdown has elapsed. */
    skipAd: (): boolean => ads?.finishCurrentAd('skip') ?? false,
    /** Starts a scheduled ad break immediately by id. */
    triggerAdBreak: (breakId: string): boolean =>
      ads
        ? ads.triggerAdBreak(
            breakId,
            progress.getSnapshot().currentTime,
            getState().isPlaying,
          )
        : false,
    /** The mounted video view, for picture-in-picture. Only `VideoSurface` calls this. */
    attachView: (next: PlayerView | null) => {
      view = next;
    },
  };
};

/** @internal */
export type PlayerCommands = ReturnType<typeof createPlayerCommands>;

/** @internal */
export const PlayerCommandsContext = createContext<PlayerCommands | undefined>(
  undefined,
);

/** @internal */
export const usePlayerCommands = (): PlayerCommands => {
  const commands = useContext(PlayerCommandsContext);
  if (commands === undefined)
    throw new Error('This hook must be used within a VideoProvider');
  return commands;
};
