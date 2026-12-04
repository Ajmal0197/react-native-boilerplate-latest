/// <reference lib="dom" />
import { PLAYER_ID_PREFIX } from './fullscreen/playerId';

export interface Spec {
  /**
   * Puts `element`, the player around the caller's own video, in browser fullscreen. Without one, the
   * first player on the page.
   *
   * @returns Whether the browser went fullscreen.
   */
  enterFullscreen(element?: Element | null): Promise<boolean>;
  /**
   * Leaves browser fullscreen, if the page is in it.
   *
   * @returns `false` when the browser can't leave it.
   */
  exitFullscreen(): Promise<boolean>;
  isFullscreen(): Promise<boolean>;
  /**
   * Whether the browser supports picture-in-picture for video elements
   * (`document.pictureInPictureEnabled`). Synchronous, so it can be used while rendering.
   */
  isPictureInPictureSupported(): boolean;
}

interface LegacyFullscreenElement extends Element {
  webkitRequestFullscreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
}

interface LegacyFullscreenDocument extends Document {
  webkitExitFullscreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenElement?: Element | null;
  msFullscreenElement?: Element | null;
}

export const NativeVideoToolkit: Spec = {
  enterFullscreen: async (element?: Element | null): Promise<boolean> => {
    try {
      const videoSurface =
        element ?? document.querySelector(`[id^="${PLAYER_ID_PREFIX}"]`);
      if (!videoSurface) {
        console.error('No video player element found');
        return false;
      }

      const legacyElement = videoSurface as LegacyFullscreenElement;
      if (videoSurface.requestFullscreen) {
        await videoSurface.requestFullscreen();
      } else if (legacyElement.webkitRequestFullscreen) {
        await legacyElement.webkitRequestFullscreen();
      } else if (legacyElement.msRequestFullscreen) {
        await legacyElement.msRequestFullscreen();
      } else {
        console.warn('Fullscreen API is not supported in this browser.');
        return false;
      }
      return true;
    } catch (err) {
      console.error('Error entering fullscreen:', err);
      return false;
    }
  },

  exitFullscreen: async (): Promise<boolean> => {
    try {
      const legacyDocument = document as LegacyFullscreenDocument;
      if (document.fullscreenElement) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (legacyDocument.webkitExitFullscreen) {
          await legacyDocument.webkitExitFullscreen();
        } else if (legacyDocument.msExitFullscreen) {
          await legacyDocument.msExitFullscreen();
        } else {
          console.warn('Fullscreen exit API not supported in this browser.');
          return false;
        }
      }
      return true;
    } catch (err) {
      console.error('Error exiting fullscreen:', err);
      return false;
    }
  },

  isFullscreen: async (): Promise<boolean> => {
    try {
      const legacyDocument = document as LegacyFullscreenDocument;
      return !!(
        document.fullscreenElement ||
        legacyDocument.webkitFullscreenElement ||
        legacyDocument.msFullscreenElement
      );
    } catch (err) {
      console.error('Error checking fullscreen state:', err);
      return false;
    }
  },

  isPictureInPictureSupported: (): boolean => {
    return (
      typeof document !== 'undefined' && !!document.pictureInPictureEnabled
    );
  },
};

export default NativeVideoToolkit;
