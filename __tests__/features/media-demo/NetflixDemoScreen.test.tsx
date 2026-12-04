import React from 'react';
import { NetflixDemoScreen } from '@features/media-demo/screens/NetflixDemoScreen';
import { storage } from '@services/storage';
import { fireEvent, render, screen } from '@test-utils';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as never;
const route = { key: 'NetflixDemo-key', name: 'NetflixDemo' } as never;

describe('NetflixDemoScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    storage.clearAll();
  });

  it('renders header, OTT quick tests, sources, and initial state', async () => {
    await render(<NetflixDemoScreen navigation={navigation} route={route} />);

    expect(screen.getByText('Netflix OTT Experience')).toBeTruthy();
    expect(screen.getByText('TOOLKIT + OTT')).toBeTruthy();
    expect(screen.getByText('OTT Quick Feature Tests')).toBeTruthy();
    expect(screen.getByText('Select Source')).toBeTruthy();
    expect(screen.getByText('Angel One (6 Audio + 4 Sub HLS)')).toBeTruthy();
    expect(screen.getByText('Player Event Log:')).toBeTruthy();
    expect(screen.getByText('Ready')).toBeTruthy();
  });

  it('allows switching sources and triggering toolkit quick controls', async () => {
    await render(<NetflixDemoScreen navigation={navigation} route={route} />);

    await fireEvent.press(screen.getByTestId('source-chip-oceans'));
    await fireEvent.press(screen.getByTestId('source-chip-bbb'));
    await fireEvent.press(screen.getByTestId('source-chip-cld'));
    await fireEvent.press(screen.getByTestId('source-chip-apple_fmp4'));
    await fireEvent.press(screen.getByTestId('source-chip-apple_16x9'));
    await fireEvent.press(screen.getByTestId('source-chip-atmos'));
    await fireEvent.press(screen.getByTestId('source-chip-live'));
    await fireEvent.press(screen.getByTestId('source-chip-angel'));

    await fireEvent.press(screen.getByTestId('btn-jump-intro'));
    expect(screen.getByText('Seeked to Intro (5s)')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-jump-up-next'));
    await fireEvent.press(screen.getByTestId('btn-toggle-play'));
    await fireEvent.press(screen.getByTestId('btn-toggle-mute'));
    await fireEvent.press(screen.getByTestId('btn-trigger-pip'));
    await fireEvent.press(screen.getByTestId('btn-open-settings'));
    await fireEvent.press(screen.getByTestId('btn-sim-error'));
    expect(screen.getByText('Simulated Network Failure')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('btn-sim-error'));
    await fireEvent.press(screen.getByTestId('btn-toggle-fullscreen'));

    expect(screen.queryByTestId('btn-toggle-fullscreen')).toBeNull();
    expect(
      screen.getByTestId('video-fullscreen-button').props.accessibilityLabel,
    ).toBe('Exit fullscreen');
  });

  it('renders resume pill when saved position exists and seeks on press', async () => {
    storage.setNumber('media_demo_resume_angel', 25);
    await render(<NetflixDemoScreen navigation={navigation} route={route} />);

    await fireEvent.press(screen.getByTestId('btn-resume-saved'));
    expect(screen.getByText('Resumed at 25s')).toBeTruthy();
  });

  it('supports triggering and toggling client-side ad breaks', async () => {
    await render(<NetflixDemoScreen navigation={navigation} route={route} />);

    await fireEvent.press(screen.getByTestId('btn-trigger-ad'));
    expect(screen.getByTestId('video-ad-overlay')).toBeTruthy();
    expect(screen.getByText('Triggered Mid-Roll Ad')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-toggle-ads'));
    expect(screen.getByText('Ads: Off')).toBeTruthy();
    expect(screen.queryByTestId('video-ad-overlay')).toBeNull();
  });

  it('calls goBack on back button press', async () => {
    await render(<NetflixDemoScreen navigation={navigation} route={route} />);

    await fireEvent.press(screen.getByTestId('btn-back-netflix-demo'));
    expect((navigation as { goBack: jest.Mock }).goBack).toHaveBeenCalledTimes(
      1,
    );
  });
});
