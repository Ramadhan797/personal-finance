import {
  SampleBalance,
  SampleBars,
  SampleButtons,
  SampleField,
  SampleGlassButtons,
  SampleList,
  SampleMenu,
  SamplePicker,
  SampleSheet,
} from './samples';
import type { ButtonsProps, DraftProps, SelectionProps, SheetProps } from './experiments';

export const NativeButtons = (props: ButtonsProps) => <SampleButtons {...props} proposed />;
export const NativeGlassButtons = SampleGlassButtons;
export const NativePicker = (props: SelectionProps) => <SamplePicker {...props} proposed />;
export const NativeList = (props: SelectionProps) => <SampleList {...props} proposed />;
export const NativeField = (props: Pick<DraftProps, 'note' | 'setNote'>) => (
  <SampleField {...props} proposed />
);
export const NativeMenu = (props: Pick<DraftProps, 'wallet' | 'setWallet'>) => (
  <SampleMenu {...props} proposed />
);
export const NativeSheet = (props: SheetProps) => <SampleSheet {...props} proposed />;
export const NativeBalance = () => <SampleBalance proposed />;
export const NativeChart = (props: SelectionProps) => <SampleBars {...props} proposed />;
