import type { RootStackScreenProps } from '@navigation/types';
import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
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
  useProgress,
  type ThemeOverrides,
} from 'react-native-video-toolkit';
import {
  FEATURE_TOGGLE_GROUPS,
  INITIAL_BOARD_FEATURES,
  type ThemePresetName,
  type ToolkitFeatureFlags,
} from '../featureMatrixConfig';
import {
  SAMPLE_HLS_STREAM,
  SAMPLE_LIVE_STREAM,
  SAMPLE_PROGRESSIVE_WITH_SUBS,
  SAMPLE_VOD_VIDEO,
} from '../sampleData';

const PRESET_COLORS: Record<ThemePresetName, string> = {
  cinema: '#E50914',
  sports: '#1F80E5',
  minimal: '#00C853',
};

const BoardSkipOverlay: React.FC<{ visible: boolean }> = ({ visible }) => {
  const { seek } = useProgress();
  const { fullscreen } = useFullscreen();
  return (
    <VideoPlayer.Overlay
      visible={visible}
      pointerEvents="box-none"
      style={[styles.skipOverlay, fullscreen && styles.skipOverlayFullscreen]}
    >
      <VideoPlayer.SkipButton
        visible={visible}
        label="Skip Intro"
        onPress={() => seek(18)}
      />
    </VideoPlayer.Overlay>
  );
};

export const FeatureToggleBoardScreen: React.FC<
  RootStackScreenProps<'FeatureToggleBoard'>
> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [features, setFeatures] = useState<ToolkitFeatureFlags>(
    INITIAL_BOARD_FEATURES,
  );
  const [preset, setPreset] = useState<ThemePresetName>('cinema');
  const [accentColor, setAccentColor] = useState('#E50914');
  const [sourceIndex, setSourceIndex] = useState(0);

  const boardSources = [
    { label: 'Angel One HLS', data: SAMPLE_VOD_VIDEO },
    { label: 'Oceans MP4+VTT', data: SAMPLE_PROGRESSIVE_WITH_SUBS },
    { label: 'Mux 1080p HLS', data: SAMPLE_HLS_STREAM },
    { label: 'Unified Live', data: SAMPLE_LIVE_STREAM },
  ];
  const currentEntry = boardSources[sourceIndex]!;

  const theme = useMemo<ThemeOverrides>(
    () => ({
      colors: {
        sliderTrackActive: accentColor,
        sliderThumb: accentColor,
        sliderSegment: 'rgba(255, 255, 255, 0.35)',
        buttonPrimaryBackground: accentColor,
      },
    }),
    [accentColor],
  );

  const toggleFeature = (key: keyof ToolkitFeatureFlags) => {
    setFeatures(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <View
      style={[styles.container, { paddingBottom: Math.max(insets.bottom, 16) }]}
    >
      <View
        style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 4 }]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          testID="btn-back-toggle-board"
        >
          <Text style={[styles.backText, { color: accentColor }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Feature Flag Playground</Text>
        <View style={styles.tag}>
          <Text style={styles.tagText}>LIVE TOGGLES</Text>
        </View>
      </View>

      <View style={styles.playerWrapper}>
        <VideoProvider
          config={{
            autoPlay: features.autoPlay,
            autoHideControls: features.autoHideControls,
            enableDoubleTapGestures: features.enableDoubleTapGestures,
            enablePanGestures: features.enablePanGestures,
            enableFullscreen: features.enableFullscreen,
            enableScreenRotation: features.enableScreenRotation,
            enablePictureInPicture: features.enablePictureInPicture,
            fullscreenMode: features.nativeFullscreen ? 'native' : 'toolkit',
            safeAreaInsets: insets,
          }}
          theme={theme}
        >
          <VideoPlayer
            source={currentEntry.data.source}
            customVideoTracks={currentEntry.data.customVideoTracks}
            setup={player => {
              player.loop = features.loopPlayback;
            }}
          >
            <DefaultLayout
              title={currentEntry.data.title}
              subtitle={currentEntry.data.subtitle}
              progressBarProps={{
                segments: features.showSegments
                  ? currentEntry.data.segments
                  : undefined,
              }}
            />
            <BoardSkipOverlay visible={features.showSkipIntro} />
            {features.showUpNext && (
              <VideoPlayer.UpNext
                title={SAMPLE_HLS_STREAM.title}
                onPlayNext={() => setSourceIndex(2)}
              />
            )}
          </VideoPlayer>
        </VideoProvider>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.introNote}>
          Switch presets, streams, theme colors, or toggle individual toolkit
          options in real time below.
        </Text>

        <View style={styles.pillsRow}>
          {(['cinema', 'sports', 'minimal'] as ThemePresetName[]).map(p => (
            <TouchableOpacity
              key={p}
              style={[
                styles.pillBtn,
                preset === p && { borderColor: accentColor },
              ]}
              onPress={() => {
                setPreset(p);
                setAccentColor(PRESET_COLORS[p]);
              }}
              testID={`preset-btn-${p}`}
            >
              <Text style={styles.pillText}>{p.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
          {['#E50914', '#1F80E5', '#00C853', '#E1306C'].map(color => (
            <TouchableOpacity
              key={color}
              style={[
                styles.colorDot,
                { backgroundColor: color },
                accentColor === color && styles.colorDotActive,
              ]}
              onPress={() => setAccentColor(color)}
              testID={`theme-color-${color}`}
            />
          ))}
        </View>

        <View style={styles.pillsRow}>
          {boardSources.map((entry, idx) => (
            <TouchableOpacity
              key={entry.label}
              style={[
                styles.pillBtn,
                sourceIndex === idx && { borderColor: accentColor },
              ]}
              onPress={() => setSourceIndex(idx)}
              testID={`board-source-${idx}`}
            >
              <Text style={styles.pillText}>{entry.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {FEATURE_TOGGLE_GROUPS.map(group => (
          <View key={group.title} style={styles.groupCard}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            {group.items.map(item => {
              const isEnabled = Boolean(features[item.key]);
              return (
                <View key={item.key} style={styles.toggleRow}>
                  <View style={styles.toggleTextCol}>
                    <Text style={styles.toggleLabel}>{item.label}</Text>
                    <Text style={styles.toggleDesc}>{item.desc}</Text>
                  </View>
                  <Switch
                    testID={`switch-${item.key}`}
                    value={isEnabled}
                    onValueChange={() => toggleFeature(item.key)}
                    trackColor={{ false: '#3A3A3C', true: accentColor }}
                    thumbColor={isEnabled ? '#FFFFFF' : '#8E8E93'}
                  />
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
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
  tag: {
    backgroundColor: '#1E1E24',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: { color: '#AAAAAA', fontSize: 10, fontWeight: '700' },
  playerWrapper: { width: '100%', backgroundColor: '#000000' },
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
  scrollArea: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 36 },
  introNote: { color: '#8E8E93', fontSize: 12, marginBottom: 10 },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  pillBtn: {
    backgroundColor: '#16161C',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2C2C34',
  },
  pillText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  colorDot: { width: 22, height: 22, borderRadius: 11 },
  colorDotActive: { borderWidth: 2, borderColor: '#FFFFFF' },
  groupCard: {
    backgroundColor: '#16161C',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  groupTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  toggleTextCol: { flex: 1, marginRight: 12 },
  toggleLabel: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  toggleDesc: { color: '#8E8E93', fontSize: 11, marginTop: 2 },
});
