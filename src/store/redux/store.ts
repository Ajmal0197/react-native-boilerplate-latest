import { configureStore, type StoreEnhancer } from '@reduxjs/toolkit';
import rootReducer, { type RootState } from './rootReducer';

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

interface CreateStoreOptions {
  enableDevTools?: boolean;
}

const isTestRuntime = (): boolean => {
  const maybeGlobal = globalThis as {
    process?: { env?: Record<string, string | undefined> };
  };
  return Boolean(maybeGlobal.process?.env?.JEST_WORKER_ID);
};

const getDevEnhancers = (): StoreEnhancer[] => {
  if (!__DEV__ || isTestRuntime()) {
    return [];
  }

  try {
    const reactotronModule = require('@reactotron') as {
      default?: { createEnhancer?: () => StoreEnhancer };
    };
    const enhancer = reactotronModule.default?.createEnhancer?.();
    return enhancer ? [enhancer] : [];
  } catch {
    return [];
  }
};

/**
 * Factory for creating an isolated Redux store instance.
 * Keeps RTK's default middleware (serializability and immutability checks
 * run in development) so non-serializable state is caught early, and wires
 * Reactotron's enhancer in development runtime builds for MCP state tools.
 */
export const createStore = (
  preloadedState?: DeepPartial<RootState>,
  options?: CreateStoreOptions,
) => {
  const enableDevTools = options?.enableDevTools ?? true;

  return configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState as unknown as RootState,
    enhancers: getDefaultEnhancers => {
      const defaults = getDefaultEnhancers();
      if (!enableDevTools) {
        return defaults;
      }
      const devEnhancers = getDevEnhancers();
      return devEnhancers.length > 0 ? defaults.concat(devEnhancers) : defaults;
    },
  });
};

/**
 * Isolated store factory for unit and integration tests with custom preloaded state.
 */
export const createTestStore = (preloadedState?: DeepPartial<RootState>) =>
  createStore(preloadedState, { enableDevTools: false });

/**
 * Redux Toolkit Central App Store
 */
export const store = createStore();

export type { RootState };
export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = typeof store.dispatch;
