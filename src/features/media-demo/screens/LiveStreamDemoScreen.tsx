import type { RootStackScreenProps } from '@navigation/types';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  DefaultLayout,
  VideoPlayer,
  VideoProvider,
  useFullscreen,
  usePictureInPicture,
  useProgress,
  useVolume,
  type ThemeOverrides,
} from 'react-native-video-toolkit';
import { SAMPLE_LIVE_CHANNELS, type LiveChannelEntry } from '../sampleData';

const LIVE_THEME: ThemeOverrides = {
  colors: {
    sliderTrackActive: '#1F80E5',
    sliderThumb: '#1F80E5',
    tvFocus: 'rgba(31, 128, 229, 0.4)',
  },
};

interface LivePlayerBodyProps {
  selectedChannel: LiveChannelEntry;
  onSelectChannel: (channel: LiveChannelEntry) => void;
  onFullscreenChange: (isFullscreen: boolean) => void;
  onGoBack: () => void;
  topInset: number;
}

const LivePlayerBody: React.FC<LivePlayerBodyProps> = ({
  selectedChannel,
  onSelectChannel,
  onFullscreenChange,
  onGoBack,
  topInset,
}) => {
  const [lastEvent, setLastEvent] = useState<string>('Live Broadcast Ready');
  const [lowLatency, setLowLatency] = useState(true);
  const { currentTime, playableDuration, duration, seek } = useProgress();
  const { muted, toggleMute } = useVolume();
  const { fullscreen } = useFullscreen();
  const { enterPictureInPicture } = usePictureInPicture();

  useEffect(() => {
    onFullscreenChange(fullscreen);
  }, [fullscreen, onFullscreenChange]);

  return (
    <>
      {!fullscreen && (
        <View
          style={[styles.header, { paddingTop: Math.max(topInset, 16) + 4 }]}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={onGoBack}
            testID="btn-back-live-demo"
          >
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Hotstar Live Broadcast</Text>
          <View style={styles.liveTag}>
            <View style={styles.liveDot} />
            <Text style={styles.liveTagText}>LIVE</Text>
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
          source={selectedChannel.source}
          events={{
            onSeek: pos => setLastEvent(`DVR Seeked to ${Math.round(pos)}s`),
            onError: err => setLastEvent(`Live Stream Error: ${err.message}`),
          }}
        >
          <DefaultLayout
            title={`CH ${selectedChannel.channelNumber} · ${selectedChannel.name}`}
            subtitle={selectedChannel.category}
          />
        </VideoPlayer>
      </View>

      {!fullscreen && (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.sectionHeader}>
            TataPlay / Hotstar Live Channels
          </Text>
          <View style={styles.channelRow}>
            {SAMPLE_LIVE_CHANNELS.map(channel => {
              const active = channel.id === selectedChannel.id;
              return (
                <TouchableOpacity
                  key={channel.id}
                  style={[styles.channelCard, active && styles.activeChannel]}
                  onPress={() => {
                    onSelectChannel(channel);
                    setLastEvent(`Switched to Ch ${channel.channelNumber}`);
                  }}
                  testID={`channel-${channel.id}`}
                >
                  <Text style={styles.channelNum}>
                    CH {channel.channelNumber} · {channel.category}
                  </Text>
                  <Text style={styles.channelName}>{channel.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.dvrActions}>
            <TouchableOpacity
              style={styles.dvrBtn}
              onPress={() => {
                seek(Math.max(0, currentTime - 15));
                setLastEvent('Rewound -15s in DVR');
              }}
              testID="btn-live-rewind-15"
            >
              <Text style={styles.dvrBtnText}>⏪ -15s DVR</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.dvrBtn, styles.goLivePill]}
              onPress={() => {
                const liveTarget = playableDuration || duration || currentTime;
                seek(liveTarget);
                setLastEvent('Jumped to Live Edge 🔴');
              }}
              testID="btn-live-catchup"
            >
              <Text style={styles.dvrBtnText}>⚡ GO LIVE</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dvrBtn}
              onPress={() => setLowLatency(v => !v)}
              testID="btn-live-latency-toggle"
            >
              <Text style={styles.dvrBtnText}>
                {lowLatency ? 'Low-Latency Mode' : 'Standard Buffer'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dvrBtn}
              onPress={() => toggleMute()}
              testID="btn-live-mute"
            >
              <Text style={styles.dvrBtnText}>{muted ? 'Unmute' : 'Mute'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dvrBtn}
              onPress={() => enterPictureInPicture()}
              testID="btn-live-pip"
            >
              <Text style={styles.dvrBtnText}>PiP</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Live Telemetry Status:</Text>
            <Text style={styles.statusValue}>{lastEvent}</Text>
          </View>

          <Text style={styles.sectionHeader}>Live Broadcast Capabilities</Text>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              🔴 Live DVR Window & Fast Channel Switching
            </Text>
            <Text style={styles.cardDesc}>
              Uses react-native-video v7 Nitro playback with instant DVR
              seekBy/seek controls, multi-channel switching, audio/quality
              sheet, and OS Picture-in-Picture support.
            </Text>
          </View>
        </ScrollView>
      )}
    </>
  );
};

export const LiveStreamDemoScreen: React.FC<
  RootStackScreenProps<'LiveStreamDemo'>
> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [selectedChannel, setSelectedChannel] = useState(
    SAMPLE_LIVE_CHANNELS[0]!,
  );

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
        theme={LIVE_THEME}
      >
        <LivePlayerBody
          selectedChannel={selectedChannel}
          onSelectChannel={setSelectedChannel}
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
  backText: { color: '#1F80E5', fontSize: 16, fontWeight: '700' },
  headerTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(229, 9, 20, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E50914',
    gap: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E50914',
  },
  liveTagText: { color: '#E50914', fontSize: 11, fontWeight: '800' },
  playerWrapper: { width: '100%', backgroundColor: '#000000' },
  playerWrapperFullscreen: { flex: 1, justifyContent: 'center' },
  content: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 36 },
  sectionHeader: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
    marginTop: 10,
  },
  channelRow: { gap: 8, marginBottom: 14 },
  channelCard: {
    backgroundColor: '#16161C',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  activeChannel: {
    borderColor: '#1F80E5',
    backgroundColor: 'rgba(31, 128, 229, 0.16)',
  },
  channelNum: { color: '#1F80E5', fontSize: 10, fontWeight: '800' },
  channelName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  dvrActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  dvrBtn: {
    backgroundColor: '#1F1F28',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  goLivePill: {
    backgroundColor: '#E50914',
    borderColor: '#E50914',
  },
  dvrBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  statusCard: {
    backgroundColor: '#16161C',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#1F80E5',
  },
  statusLabel: { color: '#8E8E93', fontSize: 12, fontWeight: '600' },
  statusValue: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#16161C',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardDesc: { color: '#8E8E93', fontSize: 12, lineHeight: 18 },
});
