import type { SheetProps } from '../../types';
import { StyleSheet } from 'react-native';
import { PlatformUtils } from '../../utils/platform';
import {
  BottomSheetContent,
  BottomSheetOverlay,
  BottomSheetPortal,
  BottomSheetRoot,
} from '../common/BottomSheet';

/**
 * The toolkit's default `Sheet`: a bottom sheet powered by `@swmansion/react-native-bottom-sheet`
 * (`windowOverlay`) on phones, tablets and web, and a Reanimated right-hand side panel on TV.
 *
 * @param {SheetProps} props - The props for the sheet.
 * @returns {React.ReactElement} The sheet component.
 */
export const DefaultSheet = ({
  open,
  onOpenChange,
  children,
  style,
  portalHost,
  bottomInset = 0,
}: SheetProps): React.ReactElement => {
  // The TV panel spans the full height and needs no inset
  let sheetStyle = style;
  if (bottomInset > 0 && !PlatformUtils.isTV()) {
    // On top of the sheet's own bottom padding, which would otherwise replace it
    const flat = StyleSheet.flatten(style) ?? {};
    const own = flat.paddingBottom ?? flat.paddingVertical ?? flat.padding;
    sheetStyle = [
      style,
      { paddingBottom: (typeof own === 'number' ? own : 0) + bottomInset },
    ];
  }
  return (
    <BottomSheetRoot open={open} onOpenChange={onOpenChange}>
      <BottomSheetPortal hostName={portalHost}>
        <BottomSheetOverlay />
        <BottomSheetContent style={sheetStyle}>{children}</BottomSheetContent>
      </BottomSheetPortal>
    </BottomSheetRoot>
  );
};
