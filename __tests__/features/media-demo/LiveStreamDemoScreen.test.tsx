import React from 'react';
import { LiveStreamDemoScreen } from '@features/media-demo/screens/LiveStreamDemoScreen';
import { fireEvent, render, screen } from '@test-utils';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as never;
const route = { key: 'LiveStreamDemo-key', name: 'LiveStreamDemo' } as never;

describe('LiveStreamDemoScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders live player, multi-channel switcher, and DVR controls', async () => {
    await render(
      <LiveStreamDemoScreen navigation={navigation} route={route} />,
    );

    expect(screen.getByText('Hotstar Live Broadcast')).toBeTruthy();
    expect(screen.getAllByText('LIVE').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('TataPlay / Hotstar Live Channels')).toBeTruthy();
    expect(screen.getByText('Live Broadcast Ready')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('channel-ch_mux_dai'));
    expect(screen.getByText('Switched to Ch 102')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-live-rewind-15'));
    expect(screen.getByText('Rewound -15s in DVR')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-live-catchup'));
    expect(screen.getByText('Jumped to Live Edge 🔴')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-live-latency-toggle'));
    expect(screen.getByText('Standard Buffer')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('btn-live-mute'));
    await fireEvent.press(screen.getByTestId('btn-live-pip'));
  });

  it('navigates back when back button pressed', async () => {
    await render(
      <LiveStreamDemoScreen navigation={navigation} route={route} />,
    );

    await fireEvent.press(screen.getByTestId('btn-back-live-demo'));
    expect((navigation as { goBack: jest.Mock }).goBack).toHaveBeenCalledTimes(
      1,
    );
  });
});
