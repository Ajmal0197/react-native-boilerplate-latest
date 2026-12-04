import type {
  AdBreak,
  CustomVideoTrack,
  ProgressBarSegment,
  SubtitleFile,
  VideoPlayerSource,
} from 'react-native-video-toolkit';

export { RANDOM_VIDEO_TEST_SAMPLES } from './testSamples';

export interface DemoVideoSource {
  id: string;
  title: string;
  subtitle: string;
  poster?: string;
  duration: number;
  type: 'hls' | 'mp4';
  source: VideoPlayerSource;
  segments?: ProgressBarSegment[];
  customVideoTracks?: CustomVideoTrack[];
  ads?: AdBreak[];
}

export interface LiveChannelEntry {
  id: string;
  channelNumber: string;
  name: string;
  category: string;
  source: VideoPlayerSource;
}

export interface DemoReelItem {
  id: string;
  title: string;
  source: VideoPlayerSource;
  poster?: string;
  duration: number;
  creator: {
    name: string;
    handle: string;
    isVerified: boolean;
  };
  description: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  musicTitle: string;
  isLiked: boolean;
}

/**
 * 1. Flagship OTT Experience: Angel One Multi-Audio + Multi-Subtitle + ABR HLS + Segments.
 */
export const SAMPLE_VOD_VIDEO: DemoVideoSource = {
  id: 'angel',
  type: 'hls',
  title: 'Angel One · Multi-Language OTT',
  subtitle: '6 Audio Languages · 4 WebVTT Subs · 5 ABR Tiers',
  poster:
    'https://res.cloudinary.com/demo/video/upload/so_1,w_640,f_jpg/samples/cld-sample-video.jpg',
  duration: 60,
  source: {
    uri: 'https://storage.googleapis.com/shaka-demo-assets/angel-one-hls/hls.m3u8',
    metadata: {
      title: 'Angel One · Multi-Language OTT',
      artist: 'Shaka Multi-Audio Showcase',
      description:
        'OTT master HLS stream with English, German, Italian, French, Spanish audio plus WebVTT subtitles.',
    },
  },
  segments: [
    { start: 2, end: 18, kind: 'intro' },
    { start: 48, end: 60, kind: 'outro' },
  ],
};

/**
 * 2. Progressive MP4 with External WebVTT + Custom Video Quality Selector.
 */
export const SAMPLE_PROGRESSIVE_WITH_SUBS: DemoVideoSource = {
  id: 'oceans',
  type: 'mp4',
  title: 'Oceans (MP4 + External WebVTT)',
  subtitle: 'Custom WebVTT Renderer · Quality Selector Menu',
  poster:
    'https://res.cloudinary.com/demo/video/upload/so_1,w_640,f_jpg/samples/sea-turtle.jpg',
  duration: 46,
  source: {
    uri: 'https://vjs.zencdn.net/v/oceans.mp4',
    externalSubtitles: [
      {
        label: 'English (External WebVTT)',
        language: 'en',
        type: 'vtt',
        uri: 'https://gist.githubusercontent.com/samdutton/ca37f3adaf4e23679957b8083e061177/raw/sample.vtt',
      },
    ] satisfies SubtitleFile[],
    metadata: {
      title: 'Oceans (MP4 + External WebVTT)',
    },
  },
  segments: [{ start: 0, end: 14, kind: 'intro' }],
  customVideoTracks: [
    { height: 720, label: '720p (HD · Oceans)' },
    { height: 480, label: '480p (SD)' },
    { height: 360, label: '360p (Data Saver)' },
  ],
};

/**
 * 3. Big Buck Bunny 1080p Full-HD ABR Movie (Mux TS HLS).
 */
export const SAMPLE_HLS_STREAM: DemoVideoSource = {
  id: 'bbb',
  type: 'hls',
  title: 'Big Buck Bunny 1080p ABR',
  subtitle: 'Mux HLS · 1080p / 720p / 480p / 380p / 240p',
  poster:
    'https://res.cloudinary.com/demo/video/upload/so_2,w_640,f_jpg/samples/elephants.jpg',
  duration: 596,
  source: {
    uri: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    metadata: { title: 'Big Buck Bunny 1080p ABR' },
  },
  segments: [
    { start: 0, end: 30, kind: 'intro' },
    { start: 540, end: 596, kind: 'outro' },
  ],
};

/**
 * 4. Apple 1080p60 High-Frame-Rate fMP4 HLS Reference.
 */
export const SAMPLE_APPLE_ADVANCED_HLS: DemoVideoSource = {
  id: 'apple_fmp4',
  type: 'hls',
  title: 'Apple 1080p60 fMP4 Reference',
  subtitle: '60 FPS Adaptive Bitrate · AC-3 + AAC · WebVTT & CC',
  duration: 180,
  source: {
    uri: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
  },
};

/**
 * 5. Apple 16:9 BipBop Multi-Language + Forced Subs + Dual Audio.
 */
export const SAMPLE_APPLE_BIPBOP_16X9: DemoVideoSource = {
  id: 'apple_16x9',
  type: 'hls',
  title: 'Apple BipBop 16:9 (Multi-Sub/CC)',
  subtitle: 'Dual Audio · EN/FR/ES/JA Forced & SDH Subtitles',
  duration: 1800,
  source: {
    uri: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
  },
};

/**
 * 6. Apple Dolby Vision / Atmos Multi-Channel Audio Showcase.
 */
export const SAMPLE_ATMOS_STREAM: DemoVideoSource = {
  id: 'atmos',
  type: 'hls',
  title: 'Apple Atmos & Multi-Channel',
  subtitle: 'Stereo · 5.1 AC-3 · 16ch Atmos · Audio Description (DVS)',
  duration: 60,
  source: {
    uri: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/adv_dv_atmos/main.m3u8',
  },
};

/**
 * 7. Cloudinary 720p-180p Adaptive HLS.
 */
export const SAMPLE_CLOUDINARY_HLS: DemoVideoSource = {
  id: 'cld',
  type: 'hls',
  title: 'Cloudinary Adaptive HLS',
  subtitle: '720p to 180p Adaptive Streaming Showcase',
  poster:
    'https://res.cloudinary.com/demo/video/upload/so_1,w_640,f_jpg/samples/cld-sample-video.jpg',
  duration: 30,
  source: {
    uri: 'https://res.cloudinary.com/demo/video/upload/sp_hd/samples/cld-sample-video.m3u8',
  },
};

/**
 * 8. Live Broadcast Streams (Verified Rolling Live & DAI Event).
 */
export const SAMPLE_LIVE_STREAM: DemoVideoSource = {
  id: 'live',
  type: 'hls',
  title: 'Unified 24/7 Live HD Broadcast',
  subtitle: 'Live Edge Rolling DVR Window · 720p25 TS HLS',
  duration: 0,
  source: {
    uri: 'https://demo.unified-streaming.com/k8s/live/stable/live.isml/.m3u8',
    metadata: {
      title: 'Unified 24/7 Live HD Broadcast',
      description:
        'Continuous Unified Streaming live channel for DVR rewind and GO LIVE catchup.',
    },
  },
};

export const SAMPLE_LIVE_CHANNELS: LiveChannelEntry[] = [
  {
    id: 'ch_unified_live',
    channelNumber: '101',
    name: 'Unified Sports & Time HD',
    category: 'LIVE 24/7 DVR',
    source: SAMPLE_LIVE_STREAM.source,
  },
  {
    id: 'ch_mux_dai',
    channelNumber: '102',
    name: 'Hotstar Event + Ad Breaks',
    category: 'DAI DISCONTINUITY',
    source: {
      uri: 'https://test-streams.mux.dev/dai-discontinuity-deltatre/manifest.m3u8',
      metadata: {
        title: 'Mux DAI Live Event Stream',
        subtitle: 'AES-128 Event Stream with Mid-Stream Ad Splices',
      },
    },
  },
  {
    id: 'ch_sports_60fps',
    channelNumber: '103',
    name: 'World Feed 1080p60',
    category: '60FPS ULTRA',
    source: SAMPLE_APPLE_ADVANCED_HLS.source,
  },
];

/**
 * 9. Native 9:16 Portrait Vertical Reels / Shorts Feed.
 */
export const SAMPLE_REELS_DATA: DemoReelItem[] = [
  {
    id: 'reel_1',
    title: 'Urban Night Sprint',
    source:
      'https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill,vc_h264,w_720/samples/cld-sample-video.mp4',
    poster:
      'https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill,so_1,w_640,f_jpg/samples/cld-sample-video.jpg',
    duration: 13,
    creator: {
      name: 'Street Motion',
      handle: '@streetmotion',
      isVerified: true,
    },
    description:
      'True 9:16 portrait H.264 feed powered by VideoPlayer + Reanimated 4 scrubber! ⚡ #reels #shorts',
    likesCount: 14200,
    commentsCount: 382,
    sharesCount: 1240,
    musicTitle: 'Night Pulse · Original Soundtrack',
    isLiked: false,
  },
  {
    id: 'reel_2',
    title: 'Coral Reef Sea Turtle',
    source:
      'https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill,vc_h264,w_720/samples/sea-turtle.mp4',
    poster:
      'https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill,so_1,w_640,f_jpg/samples/sea-turtle.jpg',
    duration: 15,
    creator: {
      name: 'Ocean Explorers',
      handle: '@oceanexplorers',
      isVerified: true,
    },
    description:
      'Deep blue underwater glide in 720p vertical portrait. Tap to pause or toggle mute! 🐢🌊 #ocean #nature',
    likesCount: 28900,
    commentsCount: 940,
    sharesCount: 3410,
    musicTitle: 'Marine Calm · Ambient Reef',
    isLiked: true,
  },
  {
    id: 'reel_3',
    title: 'Studio Choreography',
    source:
      'https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill,vc_h264,w_720/samples/dance-2.mp4',
    poster:
      'https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill,so_1,w_640,f_jpg/samples/dance-2.jpg',
    duration: 12,
    creator: {
      name: 'Aria Dance Crew',
      handle: '@ariadance',
      isVerified: true,
    },
    description:
      'Smooth vertical snapping with LegendList & react-native-video v7 Nitro backend! 💃🔥 #dance',
    likesCount: 52400,
    commentsCount: 1280,
    sharesCount: 4220,
    musicTitle: 'Studio Groove · Beat Mix 120BPM',
    isLiked: false,
  },
  {
    id: 'reel_4',
    title: 'Savannah Herd Crossing',
    source:
      'https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill,vc_h264,w_720/samples/elephants.mp4',
    poster:
      'https://res.cloudinary.com/demo/video/upload/ar_9:16,c_fill,so_1,w_640,f_jpg/samples/elephants.jpg',
    duration: 12,
    creator: {
      name: 'Wild lens TV',
      handle: '@wildlenstv',
      isVerified: true,
    },
    description:
      'Swipe between vertical clips with automatic mute & progress tracking! 🐘🌿 #wildlife',
    likesCount: 45100,
    commentsCount: 1840,
    sharesCount: 5120,
    musicTitle: 'Savannah Sunset · Field Recording',
    isLiked: false,
  },
];

/**
 * Sample client-side ad breaks (pre-roll, mid-roll, post-roll) used in the OTT demo screen.
 */
export const SAMPLE_AD_BREAKS: AdBreak[] = [
  {
    id: 'ad-preroll',
    source:
      'https://res.cloudinary.com/demo/video/upload/vc_h264,w_720/samples/cld-sample-video.mp4',
    at: 'preroll',
    skipAfter: 5,
    duration: 13,
    title: 'Featured Promo · Cloud Sponsor',
  },
  {
    id: 'ad-midroll-25',
    source:
      'https://res.cloudinary.com/demo/video/upload/vc_h264,w_720/samples/sea-turtle.mp4',
    at: 25,
    skipAfter: 5,
    duration: 15,
    title: 'Mid-Roll Break · Ocean Conservation',
    clickThroughUrl: 'https://reactnative.dev',
  },
  {
    id: 'ad-postroll',
    source:
      'https://res.cloudinary.com/demo/video/upload/vc_h264,w_720/samples/elephants.mp4',
    at: 'postroll',
    skipAfter: 3,
    duration: 12,
    title: 'Post-Roll Preview',
  },
];
