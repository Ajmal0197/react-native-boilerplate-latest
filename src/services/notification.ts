import { Platform } from 'react-native';
import notifee, {
  AndroidImportance,
  TriggerType,
  TimestampTrigger,
} from 'react-native-notify-kit';

/**
 * Centralized Notification Service using react-native-notify-kit
 *
 * Handles permissions, notification channels (Android), instant notifications,
 * and scheduled notifications with proper foreground/background handling.
 */
class NotificationService {
  private defaultChannelId = 'default_channel';
  private downloadChannelId = 'downloads_channel';
  private mediaChannelId = 'media_channel';

  /**
   * Request notification permission (Required for iOS and Android 13+)
   */
  async requestPermission(): Promise<boolean> {
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus >= 1; // Authorized or Provisional
  }

  /**
   * Ensure default Android notification channel exists
   */
  async createDefaultChannel(): Promise<string> {
    if (Platform.OS === 'android') {
      return await notifee.createChannel({
        id: this.defaultChannelId,
        name: 'Default Notifications',
        importance: AndroidImportance.HIGH,
        sound: 'default',
        vibration: true,
      });
    }
    return this.defaultChannelId;
  }

  /**
   * Ensure Android notification channel exists for background downloads
   */
  async createDownloadChannel(): Promise<string> {
    if (Platform.OS === 'android') {
      return await notifee.createChannel({
        id: this.downloadChannelId,
        name: 'Media Downloads',
        importance: AndroidImportance.LOW,
      });
    }
    return this.downloadChannelId;
  }

  /**
   * Ensure Android notification channel exists for media playback
   */
  async createMediaChannel(): Promise<string> {
    if (Platform.OS === 'android') {
      return await notifee.createChannel({
        id: this.mediaChannelId,
        name: 'Media Playback',
        importance: AndroidImportance.LOW,
      });
    }
    return this.mediaChannelId;
  }

  /**
   * Display or update a download progress notification with a native progress bar
   */
  async displayDownloadProgress(
    id: string,
    title: string,
    progress: number,
  ): Promise<string> {
    await this.requestPermission();
    const channelId = await this.createDownloadChannel();
    const isComplete = progress >= 100;

    return await notifee.displayNotification({
      id,
      title: isComplete ? 'Download Complete' : `Downloading ${title}`,
      body: isComplete
        ? `${title} is ready for offline playback`
        : `${Math.round(progress)}% downloaded`,
      android: {
        channelId,
        smallIcon: 'ic_launcher',
        ongoing: !isComplete,
        onlyAlertOnce: true,
        progress: isComplete
          ? undefined
          : {
              max: 100,
              current: Math.round(progress),
              indeterminate: false,
            },
        pressAction: {
          id: 'default',
        },
      },
      ...(isComplete ? { ios: { sound: 'default' } } : {}),
    });
  }

  /**
   * Display or update ongoing media playback notification for background audio
   */
  async displayMediaPlaybackNotification(
    id: string,
    title: string,
    subtitle: string,
    isPlaying: boolean,
  ): Promise<string> {
    await this.requestPermission();
    const channelId = await this.createMediaChannel();

    return await notifee.displayNotification({
      id,
      title,
      body: subtitle,
      android: {
        channelId,
        smallIcon: 'ic_launcher',
        ongoing: isPlaying,
        onlyAlertOnce: true,
        pressAction: {
          id: 'default',
        },
        actions: [
          {
            title: isPlaying ? '❚❚ Pause' : '▶ Play',
            pressAction: { id: isPlaying ? 'action_pause' : 'action_play' },
          },
        ],
      },
    });
  }

  /**
   * Display an instant local notification
   */
  async displayNotification(
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<string> {
    await this.requestPermission();
    const channelId = await this.createDefaultChannel();

    return await notifee.displayNotification({
      title,
      body,
      data,
      android: {
        channelId,
        smallIcon: 'ic_launcher',
        pressAction: {
          id: 'default',
        },
      },
      ios: {
        sound: 'default',
      },
    });
  }

  /**
   * Schedule a notification after delaySeconds from now
   */
  async scheduleNotification(
    title: string,
    body: string,
    delaySeconds: number,
  ): Promise<string> {
    await this.requestPermission();
    const channelId = await this.createDefaultChannel();

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: Date.now() + delaySeconds * 1000,
    };

    return await notifee.createTriggerNotification(
      {
        title,
        body,
        android: {
          channelId,
          smallIcon: 'ic_launcher',
          pressAction: {
            id: 'default',
          },
        },
        ios: {
          sound: 'default',
        },
      },
      trigger,
    );
  }

  /**
   * Cancel a specific notification by ID
   */
  async cancelNotification(notificationId: string): Promise<void> {
    await notifee.cancelNotification(notificationId);
  }

  /**
   * Cancel all pending notifications
   */
  async cancelAllNotifications(): Promise<void> {
    await notifee.cancelAllNotifications();
  }
}

export const notificationService = new NotificationService();
