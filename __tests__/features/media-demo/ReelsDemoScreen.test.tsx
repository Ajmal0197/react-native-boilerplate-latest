import React from 'react';
import { ReelsDemoScreen } from '@features/media-demo/screens/ReelsDemoScreen';
import { fireEvent, render, screen } from '@test-utils';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as never;
const route = { key: 'ReelsDemo-key', name: 'ReelsDemo' } as never;

describe('ReelsDemoScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders reels header, telemetry, fit mode toggle, and rail actions', async () => {
    await render(<ReelsDemoScreen navigation={navigation} route={route} />);

    expect(screen.getByText('Reels / Shorts')).toBeTruthy();
    expect(screen.getByText('FIT: COVER')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-toggle-fit-mode'));
    expect(screen.getByText('FIT: CONTAIN')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-like-reel_1'));
    await fireEvent.press(screen.getByTestId('btn-share-reel_1'));
    await fireEvent.press(screen.getByTestId('btn-mute-reel_1'));
    await fireEvent.press(screen.getByTestId('btn-play-reel_1'));
    expect(
      screen.getByTestId('reel-tap-surface-reel_1').props.accessibilityLabel,
    ).toBe('Play reel');
    expect(screen.getByTestId('reel-paused-badge-reel_1')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('reel-tap-surface-reel_1'));
    expect(
      screen.getByTestId('reel-tap-surface-reel_1').props.accessibilityLabel,
    ).toBe('Pause reel');

    await fireEvent.press(screen.getByTestId('reel-tap-surface-reel_1'));
    expect(
      screen.getByTestId('reel-tap-surface-reel_1').props.accessibilityLabel,
    ).toBe('Play reel');

    await fireEvent.press(screen.getByTestId('btn-comment-reel_1'));
    expect(screen.getByTestId('reels-comments-modal')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('btn-close-comments'));
  });

  it('plays next reel only after finger is removed and pagination settles', async () => {
    await render(<ReelsDemoScreen navigation={navigation} route={route} />);
    const feed = screen.getByTestId('reels-feed');

    await fireEvent(feed, 'touchStart');
    await fireEvent(feed, 'scrollBeginDrag');
    await fireEvent(feed, 'scroll', {
      nativeEvent: {
        contentOffset: { x: 0, y: 844 },
        contentSize: { height: 4220, width: 390 },
        layoutMeasurement: { height: 844, width: 390 },
      },
    });
    expect(
      screen.getByTestId('reel-tap-surface-reel_1').props.accessibilityLabel,
    ).toBe('Play reel');
    expect(
      screen.getByTestId('reel-tap-surface-reel_2').props.accessibilityLabel,
    ).toBe('Play reel');

    await fireEvent(feed, 'momentumScrollBegin');
    await fireEvent(feed, 'momentumScrollEnd', {
      nativeEvent: { contentOffset: { y: 844 } },
    });
    // Still blocked while finger stays touching the screen
    expect(
      screen.getByTestId('reel-tap-surface-reel_2').props.accessibilityLabel,
    ).toBe('Play reel');

    await fireEvent(feed, 'scrollEndDrag', {
      nativeEvent: { contentOffset: { y: 844 } },
    });
    await fireEvent(feed, 'momentumScrollEnd', {
      nativeEvent: { contentOffset: { y: 844 } },
    });
    expect(screen.getByText(/#2\//)).toBeTruthy();
    expect(
      screen.getByTestId('reel-tap-surface-reel_1').props.accessibilityLabel,
    ).toBe('Play reel');
    expect(
      screen.getByTestId('reel-tap-surface-reel_2').props.accessibilityLabel,
    ).toBe('Pause reel');
    expect(
      screen.getByTestId('reel-tap-surface-reel_3').props.accessibilityLabel,
    ).toBe('Play reel');
    expect(feed.props.extraData).toContain('1-0-');

    // Inactive reels above and below ignore play presses while non-current
    await fireEvent.press(screen.getByTestId('reel-tap-surface-reel_1'));
    await fireEvent.press(screen.getByTestId('btn-play-reel_3'));
    expect(
      screen.getByTestId('reel-tap-surface-reel_1').props.accessibilityLabel,
    ).toBe('Play reel');
    expect(
      screen.getByTestId('reel-tap-surface-reel_3').props.accessibilityLabel,
    ).toBe('Play reel');
    expect(
      screen.getByTestId('reel-tap-surface-reel_2').props.accessibilityLabel,
    ).toBe('Pause reel');
  });

  it('navigates back when back button pressed', async () => {
    await render(<ReelsDemoScreen navigation={navigation} route={route} />);

    await fireEvent.press(screen.getByTestId('btn-back-reels-demo'));
    expect((navigation as { goBack: jest.Mock }).goBack).toHaveBeenCalledTimes(
      1,
    );
  });
});
