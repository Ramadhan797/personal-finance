import { useAppearance } from './ThemeProvider';

const appleWhite = {
  canvas: '#F5F5F7',
  ink: '#17171B',
  muted: '#53545F',
  blue: '#2455A0',
  income: '#226547',
  line: '#28283D20',
  edge: '#FFFFFFD9',
  card: '#FFFFFFDF',
  highlight: '#EDF2FA',
  dock: '#FFFFFF87',
  selected: '#DFE8F7',
  tint: '#9ABFF39C',
  chartIncome: '#3468B8',
  chartExpense: '#858896',
  shadow: '0px 4px 12px rgba(12,25,52,0.10)',
};
const midnight: typeof appleWhite = {
  canvas: '#09090B',
  ink: '#F4F4F6',
  muted: '#B4B5C2',
  blue: '#A0C2FC',
  income: '#9ADAB6',
  line: '#C6C9EB24',
  edge: '#C3C9E346',
  card: '#202127DB',
  highlight: '#242A39',
  dock: '#25252F86',
  selected: '#202944',
  tint: '#294A81B5',
  chartIncome: '#8CAEEC',
  chartExpense: '#818590',
  shadow: '0px 4px 12px rgba(0,0,0,0.32)',
};

export function useHomeGlass() {
  return useAppearance().scheme === 'dark' ? midnight : appleWhite;
}
