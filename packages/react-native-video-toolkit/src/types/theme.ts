/**
 * Subtitle style options compatible with `react-native-video`'s `SubtitleStyle` (7.0.0-rc.0+).
 * Defined locally so TypeScript compiles cleanly against `react-native-video@7.0.0-beta.15` while
 * preserving the exact public `theme.subtitles` shape.
 */
export interface SubtitleStyle {
  fontScale?: number;
  foregroundColor?: string;
  backgroundColor?: string;
  windowColor?: string;
  edgeType?: 'none' | 'outline' | 'dropShadow' | 'raised' | 'depressed';
  edgeColor?: string;
  bottomPadding?: number;
}

/**
 * Represents the theme for the video player.
 */
export interface Theme {
  /**
   * The colors used in the theme.
   */
  colors: {
    textMain: string;
    textSecondary: string;
    iconNormal: string;
    sliderTrackActive: string;
    sliderTrackInactive: string;
    sliderTrackCache: string;
    sliderThumb: string;
    /** Parts of the video marked on the progress bar, such as its intro (`ProgressBar`'s `segments`). */
    sliderSegment?: string;
    /** Highlight color for mid-roll `'ad'` segments on the progress bar. */
    adSegment?: string;
    menuBackground: string;
    menuBorder: string;
    menuText: string;
    menuSeparator: string;
    /** Filled buttons, such as UpNext's "Play now". */
    buttonPrimaryBackground?: string;
    buttonPrimaryText?: string;
    /** Outlined buttons, such as UpNext's "Cancel". */
    buttonSecondaryBorder?: string;
    buttonSecondaryText?: string;
    badgeBackground: string;
    scrim?: string;
    ripple: string;
    /** Highlight behind the focused control on TV. */
    tvFocus?: string;
    spinner: string;
  };
  /**
   * The icon sizes used in the theme.
   */
  iconSizes: {
    sm: number;
    md: number;
    lg: number;
  };
  /**
   * The font sizes used in the theme.
   */
  fontSizes: {
    sm: number;
    md: number;
    lg: number;
  };
  /**
   * How the player draws subtitles: react-native-video's `SubtitleStyle`, passed to `VideoView` as
   * it is. Empty by default, which keeps the platform's style and the viewer's system subtitle settings.
   * - Colours are `#RRGGBB` or alpha-first `#AARRGGBB` (`#80000000` is half-transparent black).
   * - `windowColor` and `edgeColor` work on Android only.
   * - `bottomPadding` (a share of the video's height) adds space under the subtitles on Android,
   *   but pins their position on iOS, overriding the system's placement.
   * - On web the browser draws subtitles with its `::cue` styles, and this has no effect.
   */
  subtitles?: SubtitleStyle;
}

/**
 * The `theme` you pass to `VideoProvider`: any group, and any key within a group. Keys left out
 * keep their default value.
 */
export interface ThemeOverrides {
  colors?: Partial<Theme['colors']>;
  iconSizes?: Partial<Theme['iconSizes']>;
  fontSizes?: Partial<Theme['fontSizes']>;
  subtitles?: SubtitleStyle;
}

/**
 * The theme after the provider merges in the defaults: every color is set.
 * @internal
 */
export type ResolvedTheme = Omit<Theme, 'colors' | 'subtitles'> & {
  colors: Required<Theme['colors']>;
  subtitles: SubtitleStyle;
};
