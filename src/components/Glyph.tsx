import Svg, { Path } from 'react-native-svg';

const paths = {
  eye: 'M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  eyeOff:
    'M3 3l18 18M5 8c-1.9 1.6-3 4-3 4s3.8 6 10 6c1.8 0 3.3-.5 4.6-1.2M9 6.4c.9-.3 1.9-.4 3-.4 6.2 0 10 6 10 6s-1 1.8-2.6 3.2',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18m-13 5h2m4 0h2',
  meal: 'M5 3v5a3 3 0 0 0 6 0V3M8 3v18M19 3c-3 2-4 5-4 9h4m0-9v18',
  cup: 'M4 8h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zm12 1h3a2 2 0 0 1 0 4h-3M3 21h16M8 3v2m4-2v2',
  car: 'm4 11 2-5h12l2 5M4 11h16v7H4zm2 7v2m12-2v2M7 14h2m6 0h2',
  bag: 'M5 8h14l1 13H4zM8 8V6a4 4 0 0 1 8 0v2',
  health: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
  bill: 'M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h8m-8 4h4',
  spark: 'm12 3 2.7 5.8L21 10l-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 10l6.3-1.2z',
  heart: 'M12 20 4 12a4.5 4.5 0 0 1 6.5-6.2L12 7.3l1.5-1.5A4.5 4.5 0 0 1 20 12z',
  book: 'M12 20c-2-2-5-3-9-3V5c4 0 7 1 9 3 2-2 5-3 9-3v12c-4 0-7 1-9 3zm0-12v12',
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
