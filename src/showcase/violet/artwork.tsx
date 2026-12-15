import { useId } from 'react';
import Svg, { Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

type Motif = 'stack' | 'income' | 'expense' | 'transfer';

const viewBoxes: Record<Motif, string> = {
  stack: '0 0 130 190',
  income: '0 0 80 100',
  expense: '0 0 111 118',
  transfer: '0 0 64 83',
};

const materials = {
  gold: ['#FFF19D', '#F2A127'],
  rim: ['#FFCE61', '#CB7621'],
  satin: ['#FFF7D1', '#F8BC4D'],
  mint: ['#B2F7D8', '#2AB991'],
  leather: ['#FF8F7F', '#D64472'],
  blue: ['#9D92F5', '#5143A1'],
} as const;

type Paint = (name: keyof typeof materials) => string;

// Original illustrations made from geometric primitives and individually drawn strokes.
export function VioletArtwork({ motif }: { motif: Motif }) {
  const id = 'violet-art-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const paint: Paint = (name) => `url(#${id}-${name})`;
  return (
    <Svg viewBox={viewBoxes[motif]} width="100%" height="100%" accessible={false} aria-hidden
      pointerEvents="none">
      <Defs>
        {Object.entries(materials).map(([name, stops]) => (
          <LinearGradient key={name} id={id + '-' + name} x1="0%" y1="8%" x2="90%" y2="100%">
            <Stop offset="0%" stopColor={stops[0]} />
            <Stop offset="100%" stopColor={stops[1]} />
          </LinearGradient>
        ))}
      </Defs>
      {motif === 'stack' && <CoinStack paint={paint} />}
      {motif === 'income' && <Income paint={paint} />}
      {motif === 'expense' && <Expense paint={paint} />}
      {motif === 'transfer' && <Transfer paint={paint} />}
    </Svg>
  );
}

function Rupiah({ color }: { color: string }) {
  return (
    <G fill="none" stroke={color} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M-21 15V-14h10c7 0 10 3 10 8s-4 8-10 8h-10M-11 2l11 13" />
      <Path d="M8 24V-5m0 4c3-4 7-5 10-4 5 1 7 5 7 10s-3 9-8 9c-4 0-7-2-9-4" />
    </G>
  );
}

function Coin({ paint }: { paint: Paint }) {
  return (
    <G>
      <Ellipse cx={5} cy={4} rx={48} ry={60} fill={paint('rim')} />
      <Ellipse rx={47} ry={60} fill={paint('gold')} />
      <Ellipse rx={38} ry={50} fill={paint('satin')} stroke="#E4992B" strokeWidth={2.7} />
      <Path d="M-30-30C-36-19-38-7-36 2" fill="none" stroke="#FFF5C4" strokeWidth={2.5} strokeLinecap="round" />
      <Rupiah color="#BA6D20" />
    </G>
  );
}

function CoinStack({ paint }: { paint: Paint }) {
  return (
    <G>
      <Ellipse cx={69} cy={178} rx={58} ry={10} fill="#120E30" opacity={0.15} />
      {[157, 140, 123].map((top) => (
        <G key={top} transform={`translate(5 ${top})`}>
          <Path d="M0 11h114v13c0 8-25 13-57 13S0 32 0 24Z" fill={paint('rim')} />
          <Ellipse cx={57} cy={11} rx={57} ry={12} fill={paint('gold')} />
          <Ellipse cx={57} cy={10} rx={47} ry={7} fill="none" stroke="#FFE4A0" strokeWidth={1.8} />
          <Path d="M20 23v8m7-6v8m7-6v8m47-8v8m7-10v8m7-10v8" fill="none" stroke="#F9C45B" opacity={0.38} />
        </G>
      ))}
      <G transform="translate(68 64) rotate(13)"><Coin paint={paint} /></G>
    </G>
  );
}

function Income({ paint }: { paint: Paint }) {
  return (
    <G>
      <Ellipse cx={39} cy={91} rx={37} ry={7} fill="#642548" opacity={0.23} />
      <G transform="translate(37 34) rotate(-12) scale(.55)"><Coin paint={paint} /></G>
      <Path d="M3 65h18V49a9 9 0 0 1 18 0v22c0 13-8 20-20 20H3Z" fill={paint('blue')} />
      <Rect x={3} y={71} width={21} height={14} rx={2} fill="#B7A8FA" />
      <Rect x={49} y={67} width={27} height={21} rx={4} fill={paint('blue')} />
      <Path d="m51 69 11.5 9.5L74 69" fill="none" stroke="#F5ECFF" strokeWidth={2} strokeLinejoin="round" />
    </G>
  );
}

function Expense({ paint }: { paint: Paint }) {
  return (
    <G>
      <Ellipse cx={57} cy={105} rx={49} ry={9} fill="#241443" opacity={0.27} />
      <G transform="translate(19 18) rotate(-22)">
        <Rect width={32} height={57} rx={5} fill={paint('mint')} />
        <Rect x={5} y={5} width={22} height={46} rx={3} fill="none" stroke="#DCFFF0" strokeWidth={1.8} />
      </G>
      <G transform="translate(49 4) rotate(11)">
        <Rect width={32} height={59} rx={5} fill={paint('mint')} />
        <Rect x={5} y={5} width={22} height={47} rx={3} fill="none" stroke="#DCFFF0" strokeWidth={1.8} />
        <Ellipse cx={16} cy={27} rx={7} ry={9} fill="#E4FFF4" opacity={0.67} />
      </G>
      <G transform="translate(7 48) rotate(-9)">
        <Rect x={1} y={4} width={89} height={59} rx={13} fill="#A53158" />
        <Rect width={88} height={57} rx={12} fill={paint('leather')} />
        <Rect x={7} y={7} width={66} height={43} rx={7} fill="none" stroke="#FFDAD0" strokeDasharray="2.5 3" />
        <Rect x={68} y={19} width={31} height={22} rx={7} fill="#BA3B65" />
        <Ellipse cx={83} cy={30} rx={5} ry={5} fill="#FFD68B" />
        <G transform="translate(34 27) scale(.51)"><Rupiah color="#FFF0BD" /></G>
      </G>
    </G>
  );
}

function Transfer({ paint }: { paint: Paint }) {
  return (
    <G>
      <G transform="translate(32 27) rotate(9) scale(.53 .43)"><Coin paint={paint} /></G>
      <Path d="M4 58h49m-9-8 9 8-9 8" fill="none" stroke="#6944AF" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M59 73H10m9-8-9 8 9 8" fill="none" stroke="#25937D" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
    </G>
  );
}
