import type {
  RootStackParamList,
  RootStackScreenProps,
} from '@navigation/types';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RANDOM_VIDEO_TEST_SAMPLES } from '../sampleData';

export const MediaShowcaseMenuScreen: React.FC<
  RootStackScreenProps<'MediaShowcase'>
> = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  const demoItems: Array<{
    id: string;
    title: string;
    subtitle: string;
    screen: keyof RootStackParamList;
    color: string;
    badge: string;
  }> = [
    {
      id: 'netflix',
      title: '🎬 Netflix OTT Experience',
      subtitle:
        'Multi-Audio, WebVTT Subtitles, PiP, Skip Intro, Up Next & Bottom Sheet Settings',
      screen: 'NetflixDemo',
      color: '#E50914',
      badge: 'PRESET: OTT',
    },
    {
      id: 'reels',
      title: '📱 Instagram Reels / Shorts Feed',
      subtitle:
        '9:16 Vertical Feed powered by LegendList, VideoPlayer & Cover Resize Mode',
      screen: 'ReelsDemo',
      color: '#E1306C',
      badge: 'PRESET: REELS',
    },
    {
      id: 'live',
      title: '🔴 Hotstar Live Broadcast',
      subtitle:
        'Live Channel Guide, DVR Seek Rewind, Live Edge Catchup & PiP Toggle',
      screen: 'LiveStreamDemo',
      color: '#1F80E5',
      badge: 'PRESET: LIVE',
    },
    {
      id: 'toggle',
      title: '🎛️ Interactive Feature Toggle Board',
      subtitle:
        'Switch presets, streams, themes & toggle every Video Toolkit flag live',
      screen: 'FeatureToggleBoard',
      color: '#00C853',
      badge: 'DEVELOPER PLAYGROUND',
    },
  ];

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
          testID="btn-back-media-showcase"
        >
          <Text style={styles.backText}>‹ Home</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Video Toolkit</Text>
        <View style={styles.versionBadge}>
          <Text style={styles.versionText}>v7 + Zero-Dep</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroBanner}>
          <Text style={styles.heroTitle}>Modern Video Toolkit</Text>
          <Text style={styles.heroDesc}>
            Built on react-native-video v7 (Nitro Modules), Reanimated 4
            scrubber, Software Mansion Bottom Sheet menus, Orientation Director,
            and {RANDOM_VIDEO_TEST_SAMPLES.length} verified test streams.
          </Text>
        </View>

        <View style={styles.architectureCard}>
          <View style={styles.architectureInfo}>
            <Text style={styles.architectureTitle}>
              Core Stack · Zero External Dependencies
            </Text>
            <Text style={styles.architectureSubtitle}>
              RN Video 7.0-beta.15 · BottomSheet 1.1.1 · Orientation 3.1.0 ·
              RNGH 3.5.0
            </Text>
          </View>
        </View>

        {demoItems.map(item => (
          <TouchableOpacity
            key={item.id}
            style={[styles.card, { borderLeftColor: item.color }]}
            onPress={() =>
              navigation.navigate(
                item.screen as
                  | 'NetflixDemo'
                  | 'ReelsDemo'
                  | 'LiveStreamDemo'
                  | 'FeatureToggleBoard',
              )
            }
            activeOpacity={0.8}
            testID={`btn-launch-${item.id}`}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.badge, { backgroundColor: item.color }]}>
                <Text style={styles.badgeText}>{item.badge}</Text>
              </View>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
            <View style={styles.cardFooter}>
              <Text style={[styles.launchText, { color: item.color }]}>
                Launch Experience →
              </Text>
            </View>
          </TouchableOpacity>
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
  backText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  headerTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  versionBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  versionText: { color: '#BBBBBB', fontSize: 11, fontWeight: '700' },
  content: { padding: 16, gap: 14 },
  heroBanner: {
    backgroundColor: '#16161C',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  heroDesc: { color: '#999999', fontSize: 13, lineHeight: 18 },
  architectureCard: {
    backgroundColor: '#14141A',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  architectureInfo: { flex: 1 },
  architectureTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  architectureSubtitle: { color: '#8E8E93', fontSize: 11, marginTop: 2 },
  card: {
    backgroundColor: '#16161C',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderLeftWidth: 5,
  },
  cardHeader: { flexDirection: 'row', marginBottom: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardSubtitle: {
    color: '#8E8E93',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
  },
  cardFooter: { flexDirection: 'row', justifyContent: 'flex-end' },
  launchText: { fontSize: 13, fontWeight: '700' },
});
