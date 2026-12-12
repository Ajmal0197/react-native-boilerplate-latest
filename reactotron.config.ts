import reactotronZustand from 'reactotron-plugin-zustand';
import Reactotron from 'reactotron-react-native';
import { reactotronRedux } from 'reactotron-redux';
import { STORAGE_KEYS } from '@config/constants';
import { storage } from '@services/storage';
import { useAppStore } from '@store/zustand/useAppStore';
import { useAuthStore } from '@store/zustand/useAuthStore';

/**
 * Reactotron Debugging & MCP Configuration
 *
 * Provides timeline monitoring, Redux action/state inspection (via createEnhancer),
 * Zustand state snapshots, network request logging, design overlays (show_overlay),
 * and custom dev commands callable from Reactotron Desktop or MCP clients.
 */
const reactotron = Reactotron.configure({
  name: 'RNBoilerplate',
})
  .useReactNative({
    asyncStorage: false, // We use MMKV instead
    networking: {
      ignoreUrls: /symbolicate/,
    },
    editor: false,
    overlay: true,
  })
  .use(reactotronRedux())
  .use(
    reactotronZustand({
      stores: [
        { name: 'authStore', store: useAuthStore },
        { name: 'appStore', store: useAppStore },
      ],
      omitFunctionKeys: true,
    }),
  )
  .connect();

reactotron.onCustomCommand({
  command: 'clearSession',
  title: 'Clear Session',
  description: 'Log out and clear authentication tokens from MMKV storage',
  handler: () => {
    useAuthStore.getState().logout();
  },
});

reactotron.onCustomCommand({
  command: 'toggleTheme',
  title: 'Toggle Theme Mode',
  description: 'Cycle theme mode between light, dark, and auto',
  handler: () => {
    const { themeMode, setThemeMode } = useAppStore.getState();
    if (themeMode === 'light') {
      setThemeMode('dark');
    } else if (themeMode === 'dark') {
      setThemeMode('auto');
    } else {
      setThemeMode('light');
    }
  },
});

reactotron.onCustomCommand({
  command: 'resetFirstLaunch',
  title: 'Reset First Launch Flag',
  description: 'Clear the first-launch flag in MMKV storage',
  handler: () => {
    storage.delete(STORAGE_KEYS.FIRST_LAUNCH_DONE);
  },
});

export default reactotron;
