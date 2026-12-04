import type { RootStackScreenProps } from '@navigation/types';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { storage } from '@services/storage';
import {
  DefaultLayout,
  VideoPlayer,
  VideoProvider,
  useAdPlayback,
  useBuffering,
  useFullscreen,
  usePictureInPicture,
  usePlayback,
  useProgress,
  useSettings,
  useVideoSelector,
  useVolume,
  type ThemeOverrides,
} from 'react-native-video-toolkit';
import {
  SAMPLE_AD_BREAKS,
  SAMPLE_APPLE_ADVANCED_HLS,
  SAMPLE_APPLE_BIPBOP_16X9,
  SAMPLE_ATMOS_STREAM,
  SAMPLE_CLOUDINARY_HLS,
  SAMPLE_HLS_STREAM,
  SAMPLE_LIVE_STREAM,
  SAMPLE_PROGRESSIVE_WITH_SUBS,
  SAMPLE_VOD_VIDEO,
  type DemoVideoSource,
} from '../sampleData';

const RESUME_KEY_PREFIX = 'media_demo_resume_';

const NETFLIX_THEME: ThemeOverrides = {
  colors: {
    sliderTrackActive: '#E50914',
    sliderThumb: '#E50914',
    sliderSegment: 'rgba(255, 255, 255, 0.35)',
    buttonPrimaryBackground: '#E50914',
    tvFocus: 'rgba(229, 9, 20, 0.4)',
  },
};

interface NetflixPlayerBodyProps {
  selectedVideo: DemoVideoSource;
  simulatingError: boolean;
  onSelectVideo: (next: DemoVideoSource) => void;
  onToggleSimError: () => void;
  onFullscreenChange: (isFullscreen: boolean) => void;
  onGoBack: () => void;
  topInset: number;
}

const NetflixPlayerBody: React.FC<NetflixPlayerBodyProps> = ({
  selectedVideo,
  simulatingError,
  onSelectVideo,
  onToggleSimError,
  onFullscreenChange,
  onGoBack,
  topInset,
}) => {
  const [lastEvent, setLastEvent] = useState<string>('Ready');
  const [dismissedUpNext, setDismissedUpNext] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(true);

  const { isPlaying, ended, togglePlayPause } = usePlayback();
  const { isPlayingAd, activeAd, canSkip, skipCountdown, triggerAdBreak } =
    useAdPlayback();
  const { buffering } = useBuffering();
  const error = useVideoSelector(state => state.error);
  const { currentTime, duration, seek } = useProgress();
  const { muted, toggleMute } = useVolume();
  const { fullscreen, toggleFullscreen } = useFullscreen();
  const { pictureInPicture, supported, enterPictureInPicture } =
    usePictureInPicture();
  const { audioTrack, videoTrack, textTrack, openSettings } = useSettings();

  useEffect(() => {
    onFullscreenChange(fullscreen);
  }, [fullscreen, onFullscreenChange]);

  const sourceList = useMemo<
    Array<{ id: string; label: string; data: DemoVideoSource }>
  >(
    () => [
      {
        id: 'angel',
        label: 'Angel One (6 Audio + 4 Sub HLS)',
        data: SAMPLE_VOD_VIDEO,
      },
      {
        id: 'oceans',
        label: 'Oceans (MP4 + External WebVTT)',
        data: SAMPLE_PROGRESSIVE_WITH_SUBS,
      },
      { id: 'bbb', label: 'Mux BBB (1080p ABR HLS)', data: SAMPLE_HLS_STREAM },
      {
        id: 'cld',
        label: 'Cloudinary (Adaptive HLS)',
        data: SAMPLE_CLOUDINARY_HLS,
      },
      {
        id: 'apple_fmp4',
        label: 'Apple 1080p60 fMP4 (HLS)',
        data: SAMPLE_APPLE_ADVANCED_HLS,
      },
      {
        id: 'apple_16x9',
        label: 'Apple BipBop (Multi-Sub/CC)',
        data: SAMPLE_APPLE_BIPBOP_16X9,
      },
      {
        id: 'atmos',
        label: 'Apple Dolby Atmos (Multi-Ch)',
        data: SAMPLE_ATMOS_STREAM,
      },
      {
        id: 'live',
        label: 'Unified 24/7 Live HD Feed',
        data: SAMPLE_LIVE_STREAM,
      },
    ],
    [],
  );

  const activeSource = useMemo(
    () =>
      simulatingError
        ? 'https://invalid-test-stream.invalid/broken.m3u8'
        : selectedVideo.source,
    [selectedVideo.source, simulatingError],
  );

  const activeAds = useMemo(() => {
    if (simulatingError || !adsEnabled || selectedVideo.id === 'live') {
      return undefined;
    }
    return SAMPLE_AD_BREAKS.filter(item => item.at !== 'preroll');
  }, [adsEnabled, selectedVideo.id, simulatingError]);

  const savedPosition = storage.getNumber(
    `${RESUME_KEY_PREFIX}${selectedVideo.id}`,
  );
  const showSkipIntro = !isPlayingAd && currentTime >= 2 && currentTime <= 18;
  const statusSummary = isPlayingAd
    ? `Ad${activeAd?.title ? `: ${activeAd.title}` : ''} (${
        canSkip ? 'Skippable' : `Skip in ${skipCountdown}s`
      })`
    : error
      ? `Error: ${error}`
      : buffering
        ? 'Buffering...'
        : ended
          ? 'Ended'
          : isPlaying
            ? 'Playing'
            : 'Paused';

  const handleSaveProgress = (pos: number) => {
    if (pos > 3 && !simulatingError && !isPlayingAd) {
      storage.setNumber(
        `${RESUME_KEY_PREFIX}${selectedVideo.id}`,
        Math.round(pos),
      );
    }
  };

  return (
    <>
      {!fullscreen && (
        <View
          style={[styles.header, { paddingTop: Math.max(topInset, 16) + 4 }]}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={onGoBack}
            testID="btn-back-netflix-demo"
          >
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Netflix OTT Experience</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>TOOLKIT + OTT</Text>
          </View>
        </View>
      )}

      <View
        style={[
          styles.playerWrapper,
          fullscreen && styles.playerWrapperFullscreen,
        ]}
      >
        <VideoPlayer
          source={activeSource}
          customVideoTracks={
            simulatingError ? undefined : selectedVideo.customVideoTracks
          }
          ads={activeAds}
          events={{
            onProgress: data => handleSaveProgress(data.currentTime),
            onSeek: pos => setLastEvent(`Seeked: ${Math.round(pos)}s`),
            onError: err => setLastEvent(`Error: ${err.message}`),
            onAdStart: ({ ad }) =>
              setLastEvent(`Ad Started: ${ad.title ?? ad.id}`),
            onAdEnd: ({ ad }) =>
              setLastEvent(`Ad Finished: ${ad.title ?? ad.id}`),
            onAdSkip: ({ ad }) =>
              setLastEvent(`Ad Skipped: ${ad.title ?? ad.id}`),
            onAdError: ({ ad }) =>
              setLastEvent(`Ad Failed Over: ${ad.title ?? ad.id}`),
          }}
        >
          <DefaultLayout
            title={
              simulatingError
                ? 'Simulated Network Failure'
                : selectedVideo.title
            }
            subtitle={selectedVideo.subtitle}
            progressBarProps={{ segments: selectedVideo.segments }}
          />
          <VideoPlayer.Overlay
            visible={showSkipIntro}
            pointerEvents="box-none"
            style={[
              styles.skipOverlay,
              fullscreen && styles.skipOverlayFullscreen,
            ]}
          >
            <VideoPlayer.SkipButton
              visible={showSkipIntro}
              label="Skip Intro"
              onPress={() => {
                seek(19);
                setLastEvent('Skipped Intro to 19s');
              }}
            />
          </VideoPlayer.Overlay>
          {!dismissedUpNext && (
            <VideoPlayer.UpNext
              title={SAMPLE_HLS_STREAM.title}
              subtitle={SAMPLE_HLS_STREAM.subtitle}
              countdown={5}
              onPlayNext={() => {
                setDismissedUpNext(false);
                onSelectVideo(SAMPLE_HLS_STREAM);
                setLastEvent('Started Up Next: Big Buck Bunny');
              }}
              onCancel={() => {
                setDismissedUpNext(true);
                setLastEvent('Dismissed Up Next');
              }}
            />
          )}
        </VideoPlayer>
      </View>

      {!fullscreen && (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.sectionHeader}>OTT Quick Feature Tests</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => {
                seek(5);
                setLastEvent('Seeked to Intro (5s)');
              }}
              testID="btn-jump-intro"
            >
              <Text style={styles.actionPillText}>Jump Intro (5s)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => {
                const target = Math.max(
                  0,
                  (duration || selectedVideo.duration || 60) - 6,
                );
                seek(target);
                setLastEvent(`Jumped near end (${Math.round(target)}s)`);
              }}
              testID="btn-jump-up-next"
            >
              <Text style={styles.actionPillText}>Jump Near End</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => {
                togglePlayPause();
                setLastEvent(isPlaying ? 'Paused' : 'Playing');
              }}
              testID="btn-toggle-play"
            >
              <Text style={styles.actionPillText}>
                {isPlaying ? 'Pause' : 'Play'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => {
                toggleMute();
                setLastEvent(muted ? 'Unmuted' : 'Muted');
              }}
              testID="btn-toggle-mute"
            >
              <Text style={styles.actionPillText}>
                {muted ? 'Unmute' : 'Mute'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => {
                enterPictureInPicture();
                setLastEvent(
                  supported ? 'Requested PiP' : 'PiP unsupported on simulator',
                );
              }}
              testID="btn-trigger-pip"
            >
              <Text style={styles.actionPillText}>
                {pictureInPicture ? 'In PiP' : 'Enter PiP'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => toggleFullscreen()}
              testID="btn-toggle-fullscreen"
            >
              <Text style={styles.actionPillText}>Fullscreen</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => openSettings()}
              testID="btn-open-settings"
            >
              <Text style={styles.actionPillText}>Settings Sheet</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => {
                onToggleSimError();
                setLastEvent(
                  simulatingError ? 'Restored stream' : 'Simulating error...',
                );
              }}
              testID="btn-sim-error"
            >
              <Text style={styles.actionPillText}>
                {simulatingError ? 'Restore Stream' : 'Sim Error'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionPill}
              onPress={() => {
                setAdsEnabled(prev => {
                  const next = !prev;
                  setLastEvent(
                    next ? 'Ad Breaks Enabled' : 'Ad Breaks Disabled',
                  );
                  return next;
                });
              }}
              testID="btn-toggle-ads"
            >
              <Text style={styles.actionPillText}>
                {adsEnabled ? 'Ads: On' : 'Ads: Off'}
              </Text>
            </TouchableOpacity>
            {adsEnabled &&
              activeAds?.some(item => item.id === 'ad-midroll-25') && (
                <TouchableOpacity
                  style={styles.actionPill}
                  onPress={() => {
                    triggerAdBreak('ad-midroll-25');
                    setLastEvent('Triggered Mid-Roll Ad');
                  }}
                  testID="btn-trigger-ad"
                >
                  <Text style={styles.actionPillText}>Play Ad Break</Text>
                </TouchableOpacity>
              )}
            {Boolean(savedPosition) && savedPosition! > 3 && (
              <TouchableOpacity
                style={styles.actionPill}
                onPress={() => {
                  seek(savedPosition!);
                  setLastEvent(`Resumed at ${savedPosition}s`);
                }}
                testID="btn-resume-saved"
              >
                <Text style={styles.actionPillText}>
                  Resume ({savedPosition}s)
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.sectionHeader}>Select Source</Text>
          <View style={styles.sourcesRow}>
            {sourceList.map(item => {
              const active =
                !simulatingError && selectedVideo.id === item.data.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.sourceChip, active && styles.activeChip]}
                  onPress={() => {
                    setDismissedUpNext(false);
                    onSelectVideo(item.data);
                    setLastEvent(`Switched to ${item.data.title}`);
                  }}
                  testID={`source-chip-${item.id}`}
                >
                  <Text style={styles.chipText}>{item.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.diagCard}>
            <Text style={styles.diagLabel}>Player Event Log:</Text>
            <Text style={styles.diagValue} numberOfLines={1}>
              {lastEvent}
            </Text>
          </View>
          <View style={styles.telemetryStrip}>
            <Text style={styles.telemetryText}>
              {`Status: ${statusSummary} · Audio: ${audioTrack?.label || 'Default'} · Quality: ${
                videoTrack?.label || 'Auto'
              } · Subtitles: ${textTrack?.label || 'Off'}`}
            </Text>
          </View>
        </ScrollView>
      )}
    </>
  );
};

export const NetflixDemoScreen: React.FC<
  RootStackScreenProps<'NetflixDemo'>
> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [selectedVideo, setSelectedVideo] =
    useState<DemoVideoSource>(SAMPLE_VOD_VIDEO);
  const [simulatingError, setSimulatingError] = useState(false);

  const handleFullscreenChange = useCallback(
    (isFullscreen: boolean) => {
      navigation.setOptions?.({ statusBarHidden: isFullscreen });
    },
    [navigation],
  );

  useEffect(
    () => () => {
      navigation.setOptions?.({ statusBarHidden: false });
    },
    [navigation],
  );

  return (
    <View
      style={[styles.container, { paddingBottom: Math.max(insets.bottom, 16) }]}
    >
      <VideoProvider
        config={{
          autoPlay: true,
          enablePictureInPicture: true,
          enableScreenRotation: true,
          safeAreaInsets: insets,
        }}
        theme={NETFLIX_THEME}
      >
        <NetflixPlayerBody
          selectedVideo={selectedVideo}
          simulatingError={simulatingError}
          onSelectVideo={next => {
            setSimulatingError(false);
            setSelectedVideo(next);
          }}
          onToggleSimError={() => setSimulatingError(prev => !prev)}
          onFullscreenChange={handleFullscreenChange}
          onGoBack={() => navigation.goBack()}
          topInset={insets.top}
        />
      </VideoProvider>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C0C0E' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#222226',
  },
  backButton: { paddingVertical: 4, paddingHorizontal: 8 },
  backText: { color: '#E50914', fontSize: 16, fontWeight: '700' },
  headerTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  badge: {
    backgroundColor: 'rgba(229, 9, 20, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E50914',
  },
  badgeText: { color: '#E50914', fontSize: 10, fontWeight: '800' },
  playerWrapper: { width: '100%', backgroundColor: '#000000' },
  playerWrapperFullscreen: { flex: 1, justifyContent: 'center' },
  skipOverlay: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingRight: 16,
    paddingBottom: 108,
    zIndex: 10000,
  },
  skipOverlayFullscreen: {
    paddingRight: 24,
    paddingBottom: 120,
  },
  content: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 36 },
  sectionHeader: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 14,
  },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionPill: {
    backgroundColor: '#1F1F28',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  actionPillText: { color: '#F2F2F7', fontSize: 11, fontWeight: '700' },
  sourcesRow: { gap: 8 },
  sourceChip: {
    backgroundColor: '#1E1E24',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  activeChip: {
    borderColor: '#E50914',
    backgroundColor: 'rgba(229, 9, 20, 0.15)',
  },
  chipText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  diagCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#16161C',
    padding: 12,
    borderRadius: 10,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#E50914',
    gap: 10,
  },
  diagLabel: { color: '#8E8E93', fontSize: 13, fontWeight: '600' },
  diagValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  telemetryStrip: {
    marginTop: 8,
    backgroundColor: '#141418',
    padding: 10,
    borderRadius: 8,
  },
  telemetryText: { color: '#8E8E93', fontSize: 11, fontWeight: '600' },
});
