import { Fragment, useId, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { HomeIcon } from '../../components/HomeIcon';
import { actionArtwork, actionCard, actionContour, dock, dockContour, organic, organicContour } from './geometry';
import { gradients, minimumTarget, radii, space, type, type Palette } from './theme';

import { wrap } from './runtime';
type Stops = readonly [string, string];

export function Shape({ path, stops, width, height, gradientEnd = "80%" }: {
  path: string;
  stops: Stops;
  width: number;
  height: number;
  gradientEnd?: string;
}) {
  const id = 'violet-gradient-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none" pointerEvents="none" aria-hidden accessible={false}
      style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2={gradientEnd} y2="100%">
          <Stop offset="0%" stopColor={stops[0]} />
          <Stop offset="100%" stopColor={stops[1]} />
        </LinearGradient>
      </Defs>
      <Path d={path} fill={`url(#${id})`} />
    </Svg>
  );
}

export function OrganicCard({
  children, artwork, stacked, stops, palette, illustrationWidth, decoration, style, contentStyle, artworkStyle,
}: {
  children: ReactNode;
  artwork: ReactNode;
  decoration?: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  artworkStyle?: StyleProp<ViewStyle>;
  stacked: boolean;
  stops: Stops;
  palette: Palette;
  illustrationWidth: number;
}) {
  return (
    <View style={[s.organic, style]} testID="violet-organic">
      <Shape path={organicContour} stops={stops} width={organic.width} height={organic.height} />
      {decoration}
      <View style={[s.organicContent, !stacked && { paddingRight: illustrationWidth - space.small }, contentStyle]}>
        {children}
      </View>
      <View style={[
        { width: illustrationWidth, height: organic.artworkHeight },
        stacked ? s.inlineArtwork : s.heroArtwork,
        typeof artwork === 'string' && [s.placeholder, { backgroundColor: palette.primary, borderColor: palette.onHeroMuted }],
        artworkStyle,
      ]} pointerEvents="none" testID="violet-hero-artwork">
        {typeof artwork === 'string'
          ? <Text style={[type.caption, s.center, { color: palette.onHero }]}>{artwork}</Text>
          : artwork}
      </View>
    </View>
  );
}

export function SummaryCard({ title, amount, palette, trend, compact = false }: {
  title: string; amount: string; palette: Palette; trend?: ReactNode; compact?: boolean;
}) {
  return (
    <View style={[s.summary, !!trend && s.summaryTrend, { backgroundColor: palette.summary }]} testID="violet-summary">
      <Text style={[type.smallLabel, { color: palette.summaryMuted }]}>{title}</Text>
      <Text selectable testID="violet-money" style={[type.metric, !trend && s.amount, compact && type.compactMetric, wrap, { color: palette.ink }]}>
        {amount}
      </Text>
      {trend && <View style={s.trend}>{trend}</View>}
    </View>
  );
}

export function SectionHeading({ children, palette }: { children: ReactNode; palette: Palette }) {
  return <Text accessibilityRole="header" style={[type.section, { color: palette.ink }]}>{children}</Text>;
}

export function ActionCard({ title, fill, tint, artwork, illustration, onPress }: {
  title: string;
  fill: Stops;
  tint: string;
  artwork: keyof typeof actionArtwork;
  illustration?: ReactNode;
  onPress: () => void;
}) {
  const slot = actionArtwork[artwork];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress}
      style={({ pressed }) => [s.actionCard, { paddingTop: slot.top + slot.height + space.tight }, pressed && s.pressed]}>
      <Shape path={actionContour} stops={fill} width={actionCard.width} height={actionCard.height} />
      <View style={[s.actionArtwork, slot, !illustration && [s.placeholder, { borderColor: tint }]]}
        accessibilityElementsHidden aria-hidden pointerEvents="none">
        {illustration ?? <Text style={[type.caption, s.center, { color: tint }]}>Placeholder ilustrasi</Text>}
      </View>
      {illustration ? (
        <View style={s.actionLabel}>
          <Text style={[type.action, wrap, title === 'Pengeluaran' && { fontSize: 14 }, { color: tint }]}>{title}</Text>
          <Svg width={14} height={14} viewBox="0 0 16 16" accessible={false} aria-hidden>
            <Path d="M2 8h11m-4-4 4 4-4 4" fill="none" stroke={tint} strokeWidth={1.4}
              strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </View>
      ) : <Text style={[type.action, { color: tint }]}>{title}</Text>}
    </Pressable>
  );
}

const destinations = [
  { label: 'Beranda', icon: 'home' },
  { label: 'Dompet', icon: 'wallet' },
  { label: 'Statistik', icon: 'insight' },
  { label: 'Profil', icon: 'profile' },
] as const;
export type Destination = (typeof destinations)[number]['label'];

export function ConcaveNavigation({ palette, selected, onSelect, onAdd, width, bottomInset, scale }: {
  palette: Palette;
  selected: Destination;
  onSelect: (destination: Destination) => void;
  onAdd: () => void;
  width: number;
  bottomInset: number;
  scale: number;
}) {
  const id = 'violet-fab-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const height = dock.height + Math.max(0, bottomInset - 22) + Math.max(0, scale - 1) * 42;
  const center = width / 2;
  const itemWidth = Math.max(minimumTarget, Math.min(72, width * 0.15));
  return (
    <View role="navigation" aria-label="Navigasi contoh Violet" pointerEvents="box-none" style={{ height: height + dock.overhang }} testID="violet-dock">
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height + dock.overhang}`}
        preserveAspectRatio="none" aria-hidden accessible={false} pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="80%" y2="100%">
            <Stop offset="0%" stopColor={gradients.fab[0]} />
            <Stop offset="100%" stopColor={gradients.fab[1]} />
          </LinearGradient>
        </Defs>
        <Path d={dockContour(width, height)} transform={`translate(0 ${dock.overhang})`} fill={palette.dock} testID="violet-dock-path" />
        <Circle cx={center} cy={dock.fab / 2} r={dock.fab / 2} fill={`url(#${id})`} />
      </Svg>
      {destinations.map(({ label, icon }, index) => {
        const active = label === selected;
        const tint = active ? palette.dockSelected : palette.dockIdle;
        const sourceX = dock.labelCenters[index] / dock.width * width;
        const clearance = dock.fab / 2 + itemWidth / 2 + 2;
        const x = index < 2 ? Math.min(sourceX, center - clearance) : Math.max(sourceX, center + clearance);
        return (
          <Fragment key={label}>
            {index === 2 && (
              <Pressable accessibilityRole="button" accessibilityLabel="Tambah transaksi contoh"
                testID="violet-fab" onPress={onAdd}
                style={({ pressed }) => [s.fab, { left: center - dock.fab / 2 }, pressed && s.pressed]}>
                <HomeIcon name="plus" color={palette.onHero} size={30} />
              </Pressable>
            )}
            <Pressable accessibilityRole="button" accessibilityLabel={label}
              aria-pressed={active} onPress={() => onSelect(label)}
              style={({ pressed }) => [s.destination, { left: x - itemWidth / 2, width: itemWidth },
                pressed && s.pressed]}>
              <HomeIcon name={icon} color={tint} size={24} />
              <Text style={[active ? type.dockActive : type.dock, s.center, wrap, { color: tint }]}>{label}</Text>
            </Pressable>
          </Fragment>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  organic: { minHeight: organic.height, marginTop: space.content, marginBottom: space.content, justifyContent: 'center' },
  organicContent: { padding: space.content, gap: space.small },
  placeholder: { borderWidth: 1, borderStyle: 'dashed', borderRadius: radii.control,
    justifyContent: 'center', alignItems: 'center', padding: space.small },
  heroArtwork: { position: 'absolute', right: -space.small, top: -(organic.artworkHeight - organic.height) / 2 },
  inlineArtwork: { alignSelf: 'flex-end', marginRight: space.content, marginBottom: space.content },
  center: { textAlign: 'center' },
  amount: { textAlign: 'right' },
  summary: { flex: 1, minWidth: 0, minHeight: 88, borderRadius: radii.summary, padding: 14, gap: space.small, justifyContent: 'center' },
  actionCard: { width: actionCard.width, minHeight: actionCard.height, padding: space.pair,
    justifyContent: 'flex-end' },
  actionArtwork: { position: 'absolute' },
  actionLabel: { flexDirection: 'row', alignItems: 'center', gap: space.tight },
  summaryTrend: { paddingTop: 10, paddingBottom: 8, gap: 1, justifyContent: 'flex-start' },
  trend: { alignSelf: 'flex-end', marginTop: 'auto' },
  destination: { position: 'absolute', top: 61, minHeight: minimumTarget, alignItems: 'center',
    justifyContent: 'flex-start', gap: space.tight },
  fab: { position: 'absolute', top: 0, width: dock.fab, height: dock.fab, borderRadius: dock.fab / 2,
    alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.72 },
});
