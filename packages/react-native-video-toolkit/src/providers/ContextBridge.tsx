import React, { useContext, type Context } from 'react';
import { ControlsFocusableContext, TVFocusContext } from '../tv/TVFocus';
import { TestIDContext } from '../utils/testIDs';
import { AdStoreContext } from './AdStore';
import { ComponentsContext } from './ComponentsProvider';
import { ControlsControllerContext } from './ControlsController';
import { PlayerCommandsContext } from './PlayerCommands';
import { ProgressStoreContext } from './ProgressStore';
import { SettingsContext, TrackSettingsContext } from './SettingsProvider';
import { VideoStoreContext } from './VideoProvider';

/**
 * Every context the toolkit's components read. Sheets can render through a portal outside the
 * providers, so the menu re-provides all of these around its content: a context added to the
 * toolkit goes in this list.
 */
const BRIDGED = [
  VideoStoreContext,
  ProgressStoreContext,
  AdStoreContext,
  ControlsControllerContext,
  PlayerCommandsContext,
  SettingsContext,
  TrackSettingsContext,
  ComponentsContext,
  TestIDContext,
  TVFocusContext,
  ControlsFocusableContext,
] as unknown as Context<unknown>[];

/**
 * Snapshot of the toolkit's context values, in `BRIDGED`'s order.
 * @internal
 */
export type BridgedContexts = unknown[];

/**
 * Reads every toolkit context so `ContextBridge` can restore them inside a portalled menu sheet.
 * @internal
 */
export const useBridgedContexts = (): BridgedContexts =>
  // `BRIDGED` never changes between renders, so calling `useContext` for each entry is fixed in order.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  BRIDGED.map(BridgedContext => useContext(BridgedContext));

/**
 * Re-provides the toolkit's contexts around `children`. Sheets and modals often render through their
 * own portal or native overlay (for example `ModalBottomSheet`'s `windowOverlay`), which can sit outside
 * `VideoProvider`; wrapped in this, the menu content keeps working wherever it ends up.
 * @internal
 */
export const ContextBridge: React.FC<{
  contexts: BridgedContexts;
  children: React.ReactNode;
}> = ({ contexts, children }) =>
  BRIDGED.reduceRight<React.ReactNode>(
    (inner, BridgedContext, i) => (
      <BridgedContext.Provider value={contexts[i]}>
        {inner}
      </BridgedContext.Provider>
    ),
    children,
  ) as React.ReactElement;
