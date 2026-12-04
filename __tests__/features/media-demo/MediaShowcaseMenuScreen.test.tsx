import React from 'react';
import { MediaShowcaseMenuScreen } from '@features/media-demo/screens/MediaShowcaseMenuScreen';
import { fireEvent, render, screen } from '@test-utils';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as never;
const route = { key: 'MediaShowcase-key', name: 'MediaShowcase' } as never;

describe('MediaShowcaseMenuScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders header, hero summary, stack banner, and demo cards', async () => {
    await render(
      <MediaShowcaseMenuScreen navigation={navigation} route={route} />,
    );

    expect(screen.getByText('Video Toolkit')).toBeTruthy();
    expect(screen.getByText('Modern Video Toolkit')).toBeTruthy();
    expect(
      screen.getByText('Core Stack · Zero External Dependencies'),
    ).toBeTruthy();
    expect(screen.getByText('🎬 Netflix OTT Experience')).toBeTruthy();
    expect(screen.getByText('📱 Instagram Reels / Shorts Feed')).toBeTruthy();
    expect(screen.getByText('🔴 Hotstar Live Broadcast')).toBeTruthy();
    expect(
      screen.getByText('🎛️ Interactive Feature Toggle Board'),
    ).toBeTruthy();
  });

  it('navigates to NetflixDemo on press', async () => {
    await render(
      <MediaShowcaseMenuScreen navigation={navigation} route={route} />,
    );

    await fireEvent.press(screen.getByTestId('btn-launch-netflix'));
    expect(
      (navigation as { navigate: jest.Mock }).navigate,
    ).toHaveBeenCalledWith('NetflixDemo');
  });

  it('navigates to ReelsDemo on press', async () => {
    await render(
      <MediaShowcaseMenuScreen navigation={navigation} route={route} />,
    );

    await fireEvent.press(screen.getByTestId('btn-launch-reels'));
    expect(
      (navigation as { navigate: jest.Mock }).navigate,
    ).toHaveBeenCalledWith('ReelsDemo');
  });

  it('navigates to LiveStreamDemo on press', async () => {
    await render(
      <MediaShowcaseMenuScreen navigation={navigation} route={route} />,
    );

    await fireEvent.press(screen.getByTestId('btn-launch-live'));
    expect(
      (navigation as { navigate: jest.Mock }).navigate,
    ).toHaveBeenCalledWith('LiveStreamDemo');
  });

  it('navigates to FeatureToggleBoard on press', async () => {
    await render(
      <MediaShowcaseMenuScreen navigation={navigation} route={route} />,
    );

    await fireEvent.press(screen.getByTestId('btn-launch-toggle'));
    expect(
      (navigation as { navigate: jest.Mock }).navigate,
    ).toHaveBeenCalledWith('FeatureToggleBoard');
  });

  it('calls goBack when back button pressed', async () => {
    await render(
      <MediaShowcaseMenuScreen navigation={navigation} route={route} />,
    );

    await fireEvent.press(screen.getByTestId('btn-back-media-showcase'));
    expect((navigation as { goBack: jest.Mock }).goBack).toHaveBeenCalledTimes(
      1,
    );
  });
});
