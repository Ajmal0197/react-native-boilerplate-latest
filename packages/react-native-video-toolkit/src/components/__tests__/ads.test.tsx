import type { AdBreak } from '../../types';
import type { VideoPlayerEventHandlers } from '../core';
import type { VideoRuntimeError } from 'react-native-video';
import React, { useImperativeHandle, type Ref } from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  fireGestureHandler,
  getByGestureTestId,
} from 'react-native-gesture-handler/jest-utils';
import { lastPlayer } from '../../../jest/fakeVideo';
import { useAdPlayback, usePlaybackRate, useProgress } from '../../hooks';
import { DefaultLayout } from '../../layouts/DefaultLayout';
import { VideoProvider, useVideo } from '../../providers';
import { VideoPlayer } from '../VideoPlayer';

type AdInspectorHandle = {
  video: ReturnType<typeof useVideo>;
  ad: ReturnType<typeof useAdPlayback>;
  rate: ReturnType<typeof usePlaybackRate>;
  progress: ReturnType<typeof useProgress>;
};

const CONTENT_URI = 'https://example.com/movie.mp4';
const PREROLL_URI = 'https://example.com/ad-preroll.mp4';
const MIDROLL_URI = 'https://example.com/ad-midroll.mp4';
const POSTROLL_URI = 'https://example.com/ad-postroll.mp4';

const Inspector = ({ handle }: { handle: Ref<AdInspectorHandle> }) => {
  const video = useVideo();
  const ad = useAdPlayback();
  const rate = usePlaybackRate();
  const progress = useProgress();
  useImperativeHandle(handle, () => ({ video, ad, rate, progress }));
  return null;
};

const renderPlayer = async (
  ads: AdBreak[],
  events?: VideoPlayerEventHandlers,
  layout?: React.ReactNode,
) => {
  const handle = React.createRef<AdInspectorHandle>();
  await render(
    <GestureHandlerRootView>
      <VideoProvider config={{ autoPlay: true }}>
        <VideoPlayer source={CONTENT_URI} ads={ads} events={events}>
          <Inspector handle={handle} />
          {layout ?? <DefaultLayout title="Movie Title" />}
        </VideoPlayer>
      </VideoProvider>
    </GestureHandlerRootView>,
  );
  return handle;
};

describe('client-side ad breaks', () => {
  it('plays a pre-roll first, enforces skip countdown, and starts main content on skip', async () => {
    const onAdStart = jest.fn();
    const onAdSkip = jest.fn();
    const onLoad = jest.fn();

    const handle = await renderPlayer(
      [
        {
          id: 'pre-1',
          source: PREROLL_URI,
          at: 'preroll',
          skipAfter: 5,
          duration: 15,
          title: 'Sponsor Ad',
        },
      ],
      { onAdStart, onAdSkip, onLoad },
    );

    expect(lastPlayer().source).toBe(PREROLL_URI);
    expect(handle.current!.ad.isPlayingAd).toBe(true);
    expect(handle.current!.ad.canSkip).toBe(false);
    expect(handle.current!.ad.skipCountdown).toBe(5);
    expect(onAdStart).toHaveBeenCalledWith(
      expect.objectContaining({
        ad: expect.objectContaining({ id: 'pre-1' }),
        index: 1,
        total: 1,
      }),
    );

    // Content controls are hidden/locked while ad UI is shown
    expect(screen.getByTestId('video-ad-overlay')).toBeTruthy();
    expect(screen.getByTestId('video-ad-overlay-countdown')).toBeTruthy();
    expect(screen.queryByTestId('video-progress-bar')).toBeNull();
    expect(screen.queryByTestId('video-settings-button')).toBeNull();

    // Seek calls do nothing while ad playback is active
    await act(() => {
      handle.current!.progress.seek(10);
    });
    expect(lastPlayer().seekTo).not.toHaveBeenCalled();

    await act(() => {
      lastPlayer().load({ duration: 15 });
      lastPlayer().progress(2, 5);
    });
    expect(handle.current!.ad.canSkip).toBe(false);
    expect(handle.current!.ad.skipCountdown).toBe(3);
    expect(onLoad).not.toHaveBeenCalled();

    await act(() => {
      lastPlayer().progress(5, 5);
    });
    expect(handle.current!.ad.canSkip).toBe(true);

    expect(screen.getByTestId('video-ad-overlay-skip')).toBeTruthy();
    await act(() => {
      fireGestureHandler(getByGestureTestId('video-ad-overlay-skip'));
    });
    expect(onAdSkip).toHaveBeenCalledTimes(1);
    expect(handle.current!.ad.isPlayingAd).toBe(false);
    expect(lastPlayer().source).toBe(CONTENT_URI);

    await act(() => {
      lastPlayer().load({ duration: 120 });
    });
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('video-progress-bar')).toBeTruthy();
  });

  it('triggers mid-roll at cue timestamp, forces 1x rate during ad, and resumes exact position & rate', async () => {
    const onAdEnd = jest.fn();
    const onProgress = jest.fn();

    const handle = await renderPlayer(
      [
        {
          id: 'mid-1',
          source: MIDROLL_URI,
          at: 20,
          skipAfter: 0,
          duration: 10,
        },
      ],
      { onAdEnd, onProgress },
    );

    expect(lastPlayer().source).toBe(CONTENT_URI);
    await act(() => {
      lastPlayer().load({ duration: 120 });
      handle.current!.rate.setPlaybackRate(1.5);
    });
    expect(lastPlayer().rate).toBe(1.5);

    // Mid-roll marker is passed as an `'ad'` segment on the progress bar
    expect(screen.getByTestId('video-progress-bar')).toBeTruthy();

    await act(() => {
      lastPlayer().progress(22, 10);
    });

    expect(handle.current!.ad.isPlayingAd).toBe(true);
    expect(lastPlayer().source).toBe(MIDROLL_URI);
    // Rate resets to 1x during the ad
    expect(lastPlayer().rate).toBe(1);

    // Ad progress should NOT leak into content `events.onProgress`
    onProgress.mockClear();
    await act(() => {
      lastPlayer().load({ duration: 10 });
      lastPlayer().progress(4, 5);
    });
    expect(onProgress).not.toHaveBeenCalled();

    await act(() => {
      lastPlayer().emit('onEnd');
    });
    expect(onAdEnd).toHaveBeenCalledTimes(1);
    expect(handle.current!.ad.isPlayingAd).toBe(false);
    expect(lastPlayer().source).toBe(CONTENT_URI);

    await act(() => {
      lastPlayer().load({ duration: 120 });
    });
    expect(lastPlayer().seekTo).toHaveBeenLastCalledWith(22);
    expect(lastPlayer().rate).toBe(1.5);
  });

  it('defers content ended / UpNext until post-roll ad completes, and fails over cleanly on ad error', async () => {
    const onEnd = jest.fn();
    const onAdError = jest.fn();

    const handle = await renderPlayer(
      [
        {
          id: 'post-1',
          source: POSTROLL_URI,
          at: 'postroll',
        },
      ],
      { onEnd, onAdError },
      <>
        <DefaultLayout title="Movie Title" />
        <VideoPlayer.UpNext title="Next Episode" onPlayNext={jest.fn()} />
      </>,
    );

    await act(() => {
      lastPlayer().load({ duration: 60 });
      lastPlayer().emit('onEnd');
    });

    expect(handle.current!.ad.isPlayingAd).toBe(true);
    expect(handle.current!.video.state.ended).toBe(false);
    expect(onEnd).not.toHaveBeenCalled();
    expect(lastPlayer().source).toBe(POSTROLL_URI);

    // Simulate ad playback failure -> fails over gracefully without corrupting main player state.error
    await act(() => {
      lastPlayer().emit('onError', {
        code: 'unknown/unknown',
        message: 'Ad load failed',
        name: 'VideoError',
        stack: '',
      } as unknown as VideoRuntimeError);
    });

    expect(onAdError).toHaveBeenCalledTimes(1);
    expect(handle.current!.ad.isPlayingAd).toBe(false);
    expect(handle.current!.video.state.error).toBeNull();
    expect(handle.current!.video.state.ended).toBe(true);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('video-up-next')).toBeTruthy();

    // Returning to content player does NOT restart movie even with autoPlay: true
    await act(() => {
      lastPlayer().load({ duration: 60 });
    });
    expect(handle.current!.video.state.ended).toBe(true);
    expect(handle.current!.video.state.isPlaying).toBe(false);
  });
});
