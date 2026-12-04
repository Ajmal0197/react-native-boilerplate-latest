import React from 'react';
import { FeatureToggleBoardScreen } from '@features/media-demo/screens/FeatureToggleBoardScreen';
import { fireEvent, render, screen } from '@test-utils';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as never;
const route = {
  key: 'FeatureToggleBoard-key',
  name: 'FeatureToggleBoard',
} as never;

describe('FeatureToggleBoardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders header, preset pills, source pills, and feature groups', async () => {
    await render(
      <FeatureToggleBoardScreen navigation={navigation} route={route} />,
    );

    expect(screen.getByText('Feature Flag Playground')).toBeTruthy();
    expect(screen.getByText('LIVE TOGGLES')).toBeTruthy();
    expect(screen.getByText('Playback & Controls')).toBeTruthy();
    expect(screen.getByText('Gestures & Orientation')).toBeTruthy();
    expect(screen.getByText('Subtitles, Overlays & PiP')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('preset-btn-sports'));
    await fireEvent.press(screen.getByTestId('theme-color-#1F80E5'));
    await fireEvent.press(screen.getByTestId('board-source-1'));
  });

  it('allows toggling switches on and off', async () => {
    await render(
      <FeatureToggleBoardScreen navigation={navigation} route={route} />,
    );

    const autoHideSwitch = screen.getByTestId('switch-autoHideControls');
    expect(autoHideSwitch.props.value).toBe(true);

    await fireEvent(autoHideSwitch, 'valueChange', false);
    expect(autoHideSwitch.props.value).toBe(false);

    const autoPlaySwitch = screen.getByTestId('switch-autoPlay');
    expect(autoPlaySwitch.props.value).toBe(false);

    await fireEvent(autoPlaySwitch, 'valueChange', true);
    expect(autoPlaySwitch.props.value).toBe(true);
  });

  it('calls goBack on back button press', async () => {
    await render(
      <FeatureToggleBoardScreen navigation={navigation} route={route} />,
    );

    await fireEvent.press(screen.getByTestId('btn-back-toggle-board'));
    expect((navigation as { goBack: jest.Mock }).goBack).toHaveBeenCalledTimes(
      1,
    );
  });
});
