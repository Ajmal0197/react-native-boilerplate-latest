import type { RootStackScreenProps } from '@navigation/types';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { LegendList } from '@legendapp/list/react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  VideoPlayer,
  VideoProvider,
  usePlayback,
  useProgress,
  useVolume,
} from 'react-native-video-toolkit';
import { SAMPLE_REELS_DATA, type DemoReelItem } from '../sampleData';

interface ReelCardProps {
  item: DemoReelItem;
  isActive: boolean;
  fitMode: 'cover' | 'contain';
  height: number;
  bottomInset: number;
  getSavedPosition: (id: string) => number;
  onSavePosition: (id: string, time: number) => void;
  onLike: (item: DemoReelItem) => void;
  onComment: (item: DemoReelItem) => void;
  onShare: (item: DemoReelItem) => void;
}

const ReelControlsOverlay: React.FC<{
  item: DemoReelItem;
  isActive: boolean;
  bottomInset: number;
  onLike: (item: DemoReelItem) => void;
  onComment: (item: DemoReelItem) => void;
  onShare: (item: DemoReelItem) => void;
}> = ({ item, isActive, bottomInset, onLike, onComment, onShare }) => {
  const { isPlaying, togglePlayPause } = usePlayback();
  const { muted, toggleMute } = useVolume();
  const { currentTime, duration } = useProgress();
  const [liked, setLiked] = useState(item.isLiked);

  return (
    <View
      style={[styles.overlay, { paddingBottom: Math.max(bottomInset, 16) }]}
      pointerEvents="box-none"
    >
      <View style={styles.metaColumn}>
        <Text style={styles.creatorHandle}>
          {item.creator.handle} {item.creator.isVerified ? '✓' : ''}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.musicLabel} numberOfLines={1}>
          ♪ {item.musicTitle}
        </Text>
      </View>

      <View style={styles.actionRail}>
        <TouchableOpacity
          style={styles.railBtn}
          onPress={() => {
            setLiked(prev => !prev);
            onLike(item);
          }}
          testID={`btn-like-${item.id}`}
        >
          <Text style={styles.railIcon}>{liked ? '❤️' : '🤍'}</Text>
          <Text style={styles.railText}>
            {liked ? item.likesCount + 1 : item.likesCount}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.railBtn}
          onPress={() => onComment(item)}
          testID={`btn-comment-${item.id}`}
        >
          <Text style={styles.railIcon}>💬</Text>
          <Text style={styles.railText}>{item.commentsCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.railBtn}
          onPress={() => onShare(item)}
          testID={`btn-share-${item.id}`}
        >
          <Text style={styles.railIcon}>↗️</Text>
          <Text style={styles.railText}>{item.sharesCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.railBtn}
          onPress={() => toggleMute()}
          testID={`btn-mute-${item.id}`}
        >
          <Text style={styles.railIcon}>{muted ? '🔇' : '🔊'}</Text>
          <Text style={styles.railText}>{muted ? 'Muted' : 'Sound'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.railBtn}
          onPress={() => {
            if (isActive) togglePlayPause();
          }}
          testID={`btn-play-${item.id}`}
        >
          <Text style={styles.railIcon}>{isPlaying ? '⏸' : '▶'}</Text>
          <Text style={styles.railText}>
            {`${Math.round(currentTime)}/${Math.round(duration || item.duration)}s`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const ActiveSyncBridge: React.FC<{ isActive: boolean }> = ({ isActive }) => {
  const { setPlaying } = usePlayback();
  useEffect(() => {
    setPlaying(isActive);
  }, [isActive, setPlaying]);
  return null;
};

const ReelInteractivePlayer: React.FC<ReelCardProps> = ({
  item,
  isActive,
  fitMode,
  height,
  bottomInset,
  getSavedPosition,
  onSavePosition,
  onLike,
  onComment,
  onShare,
}) => {
  const { isPlaying, togglePlayPause } = usePlayback();
  const { seek } = useProgress();
  const hasRestoredPosition = useRef(false);

  const handleLoad = useCallback(() => {
    const resumeAt = getSavedPosition(item.id);
    if (!hasRestoredPosition.current && resumeAt > 0.5) {
      hasRestoredPosition.current = true;
      seek(resumeAt);
    }
  }, [getSavedPosition, item.id, seek]);

  return (
    <>
      <VideoPlayer
        source={item.source}
        style={styles.reelPlayer}
        videoStyle={{ height }}
        viewProps={{
          resizeMode: fitMode,
        }}
        setup={player => {
          player.loop = true;
        }}
        events={{
          onLoad: handleLoad,
          onProgress: data => {
            if (isActive && data.currentTime > 0) {
              onSavePosition(item.id, data.currentTime);
            }
          },
        }}
      />
      <Pressable
        style={styles.tapSurface}
        onPress={() => {
          if (isActive) togglePlayPause();
        }}
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? 'Pause reel' : 'Play reel'}
        testID={`reel-tap-surface-${item.id}`}
      >
        {!isPlaying && isActive && (
          <View
            style={styles.pausedBadge}
            pointerEvents="none"
            testID={`reel-paused-badge-${item.id}`}
          >
            <Text style={styles.pausedIcon}>▶</Text>
          </View>
        )}
      </Pressable>
      <ReelControlsOverlay
        item={item}
        isActive={isActive}
        bottomInset={bottomInset}
        onLike={onLike}
        onComment={onComment}
        onShare={onShare}
      />
      <View style={styles.progressDock} pointerEvents="box-none">
        <VideoPlayer.ProgressBar height={3} thumbWidth={8} />
      </View>
    </>
  );
};

const ReelCard: React.FC<ReelCardProps> = props => (
  <View style={[styles.reelItem, { height: props.height }]}>
    <VideoProvider
      config={{
        autoPlay: props.isActive,
        autoHideControls: false,
        enableFullscreen: false,
        enableScreenRotation: false,
        enableDoubleTapGestures: false,
        enablePanGestures: false,
      }}
      theme={{
        colors: {
          sliderTrackActive: '#E1306C',
          sliderThumb: '#E1306C',
        },
      }}
    >
      <ActiveSyncBridge isActive={props.isActive} />
      <ReelInteractivePlayer {...props} />
    </VideoProvider>
  </View>
);

export const ReelsDemoScreen: React.FC<RootStackScreenProps<'ReelsDemo'>> = ({
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const { height: windowHeight } = useWindowDimensions();
  const [listHeight, setListHeight] = useState(0);
  const pageHeight = Math.max(1, listHeight || windowHeight);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaging, setIsPaging] = useState(false);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');
  const [commentReel, setCommentReel] = useState<DemoReelItem | null>(null);
  const savedPositionsRef = useRef<Record<string, number>>({});
  const fingerDownRef = useRef(false);
  const hasMomentumRef = useRef(false);
  const isPagingRef = useRef(false);
  const pendingOffsetRef = useRef(0);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSettleTimer = useCallback(() => {
    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearSettleTimer(), [clearSettleTimer]);

  const syncSettledPage = useCallback(
    (offsetY: number) => {
      if (fingerDownRef.current) return;
      const next = Math.max(
        0,
        Math.min(
          SAMPLE_REELS_DATA.length - 1,
          Math.round(offsetY / pageHeight),
        ),
      );
      isPagingRef.current = false;
      setActiveIndex(next);
      setIsPaging(false);
    },
    [pageHeight],
  );

  const scheduleZeroMomentumSettle = useCallback(
    (offsetY: number) => {
      clearSettleTimer();
      settleTimerRef.current = setTimeout(() => {
        settleTimerRef.current = null;
        if (!hasMomentumRef.current && !fingerDownRef.current) {
          syncSettledPage(offsetY);
        }
      }, 60);
    },
    [clearSettleTimer, syncSettledPage],
  );

  const getSavedPosition = useCallback(
    (id: string) => savedPositionsRef.current[id] ?? 0,
    [],
  );

  const handleSavePosition = useCallback((id: string, time: number) => {
    savedPositionsRef.current[id] = time;
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  return (
    <View
      style={styles.container}
      onLayout={event => {
        const measuredHeight = Math.round(event.nativeEvent.layout.height);
        if (measuredHeight > 0 && measuredHeight !== listHeight) {
          setListHeight(measuredHeight);
        }
      }}
    >
      <View
        style={[
          styles.topBarContainer,
          {
            paddingTop: Math.max(insets.top, 16) + 4,
            pointerEvents: 'box-none',
          },
        ]}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            testID="btn-back-reels-demo"
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>
          <View style={styles.titleBlock}>
            <Text style={styles.titleText}>Reels / Shorts</Text>
            <Text style={styles.telemetrySubtext}>
              #{activeIndex + 1}/{SAMPLE_REELS_DATA.length} · RN Video v7
            </Text>
          </View>
          <TouchableOpacity
            style={styles.reelTag}
            onPress={() =>
              setFitMode(m => (m === 'cover' ? 'contain' : 'cover'))
            }
            testID="btn-toggle-fit-mode"
          >
            <Text style={styles.reelTagText}>
              {fitMode === 'cover' ? 'FIT: COVER' : 'FIT: CONTAIN'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <LegendList
        testID="reels-feed"
        data={SAMPLE_REELS_DATA}
        keyExtractor={item => item.id}
        extraData={`${activeIndex}-${isPaging ? 1 : 0}-${fitMode}-${isFocused ? 1 : 0}-${pageHeight}`}
        pagingEnabled
        recycleItems={false}
        showsVerticalScrollIndicator={false}
        estimatedItemSize={pageHeight}
        getFixedItemSize={() => pageHeight}
        onTouchStart={() => {
          fingerDownRef.current = true;
          clearSettleTimer();
        }}
        onTouchEnd={() => {
          fingerDownRef.current = false;
          if (isPagingRef.current && !hasMomentumRef.current) {
            scheduleZeroMomentumSettle(pendingOffsetRef.current);
          }
        }}
        onTouchCancel={() => {
          fingerDownRef.current = false;
          if (isPagingRef.current && !hasMomentumRef.current) {
            scheduleZeroMomentumSettle(pendingOffsetRef.current);
          }
        }}
        onScroll={event => {
          pendingOffsetRef.current = event.nativeEvent.contentOffset.y;
        }}
        onScrollBeginDrag={() => {
          fingerDownRef.current = true;
          hasMomentumRef.current = false;
          isPagingRef.current = true;
          clearSettleTimer();
          setIsPaging(true);
        }}
        onScrollEndDrag={event => {
          fingerDownRef.current = false;
          const offsetY = event.nativeEvent.contentOffset.y;
          pendingOffsetRef.current = offsetY;
          scheduleZeroMomentumSettle(offsetY);
        }}
        onMomentumScrollBegin={() => {
          hasMomentumRef.current = true;
          clearSettleTimer();
        }}
        onMomentumScrollEnd={event => {
          hasMomentumRef.current = false;
          clearSettleTimer();
          const offsetY = event.nativeEvent.contentOffset.y;
          pendingOffsetRef.current = offsetY;
          syncSettledPage(offsetY);
        }}
        renderItem={({ item, index }) => (
          <ReelCard
            item={item}
            isActive={isFocused && !isPaging && index === activeIndex}
            fitMode={fitMode}
            height={pageHeight}
            bottomInset={insets.bottom}
            getSavedPosition={getSavedPosition}
            onSavePosition={handleSavePosition}
            onLike={likedItem =>
              showToast(`❤️ Liked ${likedItem.creator.handle}`)
            }
            onComment={selected => setCommentReel(selected)}
            onShare={shared =>
              showToast(`↗️ Shared ${shared.creator.handle}'s Reel`)
            }
          />
        )}
      />

      {toastMessage && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      <Modal
        visible={Boolean(commentReel)}
        transparent
        animationType="slide"
        onRequestClose={() => setCommentReel(null)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setCommentReel(null)}
        >
          <View style={styles.commentSheet} testID="reels-comments-modal">
            <Text style={styles.commentTitle}>
              Comments · {commentReel?.creator.handle}
            </Text>
            <Text style={styles.commentItem}>
              @alex: Silky smooth Reanimated scrubber & Nitro playback! 🔥
            </Text>
            <Text style={styles.commentItem}>
              @maya: Instant mute & orientation lock support out of the box.
            </Text>
            <TouchableOpacity
              style={styles.closeCommentBtn}
              onPress={() => setCommentReel(null)}
              testID="btn-close-comments"
            >
              <Text style={styles.closeCommentText}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  reelItem: { width: '100%', backgroundColor: '#000000' },
  reelPlayer: { flex: 1, height: '100%' },
  tapSurface: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pausedBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  pausedIcon: {
    color: '#FFFFFF',
    fontSize: 28,
    marginLeft: 4,
  },
  overlay: {
    position: 'absolute',
    bottom: 20,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaColumn: { flex: 1, gap: 6 },
  creatorHandle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  description: { color: '#EAEAEF', fontSize: 13, lineHeight: 18 },
  musicLabel: { color: '#D1D1D6', fontSize: 12, fontWeight: '600' },
  actionRail: { alignItems: 'center', gap: 14 },
  railBtn: { alignItems: 'center' },
  railIcon: { fontSize: 22 },
  railText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', marginTop: 2 },
  progressDock: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 4,
  },
  topBarContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
    marginTop: -4,
  },
  titleBlock: { alignItems: 'center' },
  titleText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  telemetrySubtext: {
    color: '#D1D1D6',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  reelTag: {
    backgroundColor: 'rgba(225, 48, 108, 0.88)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  reelTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  toast: {
    position: 'absolute',
    bottom: 84,
    alignSelf: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.92)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    zIndex: 60,
  },
  toastText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  commentSheet: {
    backgroundColor: '#18181D',
    padding: 20,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    gap: 10,
  },
  commentTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  commentItem: { color: '#D1D1D6', fontSize: 13 },
  closeCommentBtn: {
    alignSelf: 'flex-end',
    backgroundColor: '#E1306C',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 6,
  },
  closeCommentText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
