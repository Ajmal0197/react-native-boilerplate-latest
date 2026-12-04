export interface VideoTestSample {
  id: string;
  title: string;
  resolution: string;
  bitrate: number;
  fps: number;
  codec: string;
  ext: string;
  url: string;
}

/**
 * Verified HTTP 200 H.264/AAC Progressive MP4 & Adaptive HLS Test Samples.
 * All entries are mobile-decoder friendly across iOS AVPlayer and Android ExoPlayer.
 */
export const RANDOM_VIDEO_TEST_SAMPLES: VideoTestSample[] = [
  {
    id: 'angel_one_hls_abr',
    title: 'Angel One Multi-Audio & Subtitles (Shaka HLS)',
    resolution: '576p',
    bitrate: 1400,
    fps: 24,
    codec: 'h264+aac',
    ext: 'm3u8',
    url: 'https://storage.googleapis.com/shaka-demo-assets/angel-one-hls/hls.m3u8',
  },
  {
    id: 'mux_bbb_1080p_hls',
    title: 'Big Buck Bunny 1080p ABR (Mux HLS)',
    resolution: '1080p',
    bitrate: 6221,
    fps: 30,
    codec: 'h264+aac',
    ext: 'm3u8',
    url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'apple_bipbop_fmp4_1080p60',
    title: 'Apple Advanced 1080p60 fMP4 (HLS)',
    resolution: '1080p',
    bitrate: 7968,
    fps: 60,
    codec: 'h264+aac/ac3',
    ext: 'm3u8',
    url: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
  },
  {
    id: 'apple_bipbop_16x9_subs',
    title: 'Apple BipBop 16:9 Multi-Language (HLS)',
    resolution: '1080p',
    bitrate: 1924,
    fps: 30,
    codec: 'h264+aac',
    ext: 'm3u8',
    url: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8',
  },
  {
    id: 'apple_dv_atmos_hls',
    title: 'Apple Dolby Atmos & SDH Reference (HLS)',
    resolution: '1080p',
    bitrate: 10800,
    fps: 24,
    codec: 'h264+ec3',
    ext: 'm3u8',
    url: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/adv_dv_atmos/main.m3u8',
  },
  {
    id: 'cloudinary_adaptive_hls',
    title: 'Cloudinary Adaptive 720p-180p (HLS)',
    resolution: '720p',
    bitrate: 3430,
    fps: 25,
    codec: 'h264+aac',
    ext: 'm3u8',
    url: 'https://res.cloudinary.com/demo/video/upload/sp_hd/samples/cld-sample-video.m3u8',
  },
  {
    id: 'unified_live_720p',
    title: 'Unified Streaming 24/7 Rolling Live (HLS)',
    resolution: '720p',
    bitrate: 1316,
    fps: 25,
    codec: 'h264+aac',
    ext: 'm3u8',
    url: 'https://demo.unified-streaming.com/k8s/live/stable/live.isml/.m3u8',
  },
  {
    id: 'mux_dai_discontinuity_hls',
    title: 'Mux DAI Ad Discontinuity Event (HLS)',
    resolution: '720p',
    bitrate: 2500,
    fps: 25,
    codec: 'h264+aac',
    ext: 'm3u8',
    url: 'https://test-streams.mux.dev/dai-discontinuity-deltatre/manifest.m3u8',
  },
  {
    id: 'vjs_oceans_mp4',
    title: 'Video.js Oceans Feature Clip (MP4)',
    resolution: '720p',
    bitrate: 2500,
    fps: 24,
    codec: 'h264+aac',
    ext: 'mp4',
    url: 'https://vjs.zencdn.net/v/oceans.mp4',
  },
  {
    id: 'w3c_bunny_trailer_mp4',
    title: 'W3C Big Buck Bunny Trailer (MP4)',
    resolution: '480p',
    bitrate: 1200,
    fps: 24,
    codec: 'h264+aac',
    ext: 'mp4',
    url: 'https://media.w3.org/2010/05/bunny/trailer.mp4',
  },
  {
    id: 'samplelib_15s_mp4',
    title: 'SampleLib 15s Mobile Progressive (MP4)',
    resolution: '480p',
    bitrate: 1000,
    fps: 30,
    codec: 'h264+aac',
    ext: 'mp4',
    url: 'https://download.samplelib.com/mp4/sample-15s.mp4',
  },
  {
    id: 'testvideos_jellyfish_720p',
    title: 'Test-Videos Jellyfish 720p (MP4)',
    resolution: '720p',
    bitrate: 850,
    fps: 30,
    codec: 'h264',
    ext: 'mp4',
    url: 'https://test-videos.co.uk/vids/jellyfish/mp4/h264/720/Jellyfish_720_10s_1MB.mp4',
  },
];
