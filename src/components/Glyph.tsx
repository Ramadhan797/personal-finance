import Svg, { Path } from 'react-native-svg';

const paths = {
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18m-13 5h2m4 0h2',
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  wallet:
    'M3 7l14-4v4M4 7h15a1 1 0 0 1 1 1v3h-6v5h6v3a1 1 0 0 1-1 1H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm12 6.5h1',
  insight: 'M4 20v-8h3v8zm6.5 0V4h3v16zm6.5 0V8h3v12z',
  profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM4 21v-2a8 6 0 0 1 16 0v2',
  transfer: 'M3 8h17m-4-4 4 4-4 4m5 4H4m4-4-4 4 4 4',
  assistant: 'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',
  plus: 'M12 5v14M5 12h14',
  menu: 'M4 7h16M4 12h12M4 17h8',
  income: 'M18 6 6 18m0-9v9h9',
  expense: 'M6 18 18 6m-9 0h9v9',
  close: 'm6 6 12 12M18 6 6 18',
  chevron: 'm9 5 7 7-7 7',
};
export function Glyph({
  name,
  color,
  size = 22,
}: {
  name: keyof typeof paths;
  color: import('react-native').ColorValue;
  size?: number;
}) {
  return (
    <Svg aria-hidden accessible={false} width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={paths[name]}
        stroke={color}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.7}
      />
    </Svg>
  );
}
