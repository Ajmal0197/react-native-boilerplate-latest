import { Platform } from 'react-native';
import notifee from 'react-native-notify-kit';
import { notificationService } from '@services/notification';

const mockedNotifee = notifee as unknown as Record<string, jest.Mock>;

describe('notificationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests permission and reports authorization', async () => {
    mockedNotifee.requestPermission.mockResolvedValueOnce({
      authorizationStatus: 0,
    });
    await expect(notificationService.requestPermission()).resolves.toBe(false);

    mockedNotifee.requestPermission.mockResolvedValueOnce({
      authorizationStatus: 1,
    });
    await expect(notificationService.requestPermission()).resolves.toBe(true);
  });

  it('creates an Android channel only on Android', async () => {
    const original = Platform.OS;
    Platform.OS = 'android';
    await notificationService.createDefaultChannel();
    expect(mockedNotifee.createChannel).toHaveBeenCalledTimes(1);

    Platform.OS = 'ios';
    await expect(notificationService.createDefaultChannel()).resolves.toBe(
      'default_channel',
    );
    expect(mockedNotifee.createChannel).toHaveBeenCalledTimes(1);
    Platform.OS = original;
  });

  it('displays an instant notification', async () => {
    await expect(
      notificationService.displayNotification('Hi', 'Body', { a: 'b' }),
    ).resolves.toBe('notification_id');
    expect(mockedNotifee.displayNotification).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Hi', body: 'Body', data: { a: 'b' } }),
    );
  });

  it('schedules a timestamp trigger notification', async () => {
    const before = Date.now();
    await notificationService.scheduleNotification('T', 'B', 5);

    const [, trigger] = mockedNotifee.createTriggerNotification.mock.calls[0];
    expect(trigger.timestamp).toBeGreaterThanOrEqual(before + 5000);
  });

  it('cancels notifications', async () => {
    await notificationService.cancelNotification('x');
    await notificationService.cancelAllNotifications();
    expect(mockedNotifee.cancelNotification).toHaveBeenCalledWith('x');
    expect(mockedNotifee.cancelAllNotifications).toHaveBeenCalledTimes(1);
  });

  it('displays download progress notification with live progress bar', async () => {
    // In progress (<100) — must NOT pass sound: undefined on iOS
    await notificationService.displayDownloadProgress('dl_1', 'Movie', 45);
    const firstPayload = mockedNotifee.displayNotification.mock.calls[0][0];
    expect(firstPayload.ios).toBeUndefined();
    expect(mockedNotifee.displayNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'dl_1',
        title: 'Downloading Movie',
        body: '45% downloaded',
        android: expect.objectContaining({
          ongoing: true,
          progress: { max: 100, current: 45, indeterminate: false },
        }),
      }),
    );

    // Complete (100) — sets string sound: 'default' on iOS
    await notificationService.displayDownloadProgress('dl_1', 'Movie', 100);
    expect(mockedNotifee.displayNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'dl_1',
        title: 'Download Complete',
        body: 'Movie is ready for offline playback',
        ios: { sound: 'default' },
        android: expect.objectContaining({
          ongoing: false,
        }),
      }),
    );
  });

  it('displays media playback notification for background audio', async () => {
    await notificationService.displayMediaPlaybackNotification(
      'media_1',
      'Sintel Trailer',
      'Blender Foundation',
      true,
    );
    expect(mockedNotifee.displayNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'media_1',
        title: 'Sintel Trailer',
        body: 'Blender Foundation',
        android: expect.objectContaining({
          ongoing: true,
        }),
      }),
    );
  });
});
