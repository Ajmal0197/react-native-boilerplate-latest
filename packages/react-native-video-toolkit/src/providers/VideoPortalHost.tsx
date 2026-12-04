import type { ReactElement } from 'react';

/**
 * Optional portal host marker retained for API compatibility.
 *
 * The toolkit's default settings sheet uses `@swmansion/react-native-bottom-sheet`'s `windowOverlay`,
 * which renders above tab bars, headers, and native modal screens automatically without requiring a
 * separate portal host component.
 */
export const VideoPortalHost = (_props: {
  name: string;
}): ReactElement | null => null;
