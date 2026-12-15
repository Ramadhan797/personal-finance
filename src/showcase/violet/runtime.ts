import { Platform } from 'react-native';

export { useLatoFonts as useVioletFonts, wrap } from '../../design/soft-playful/runtime';

export const maxWidth = 520;
export const web = Platform.OS === 'web';
export const safe = (zone: 'frame' | 'home' | 'bottom') => web ? { dataSet: { violetSafe: zone } } : {};
