import { Fragment, useId, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle, type TextStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { wrap } from './runtime';
import { Icon } from './icons';
import { dock, fabStops, minimumTarget, radius, space, type, type SoftPalette } from './theme';

export const dockItems = [
  { label: 'Beranda', icon: 'house' }, { label: 'Dompet', icon: 'wallet' },
  { label: 'Statistik', icon: 'chart-no-axes-column' }, { label: 'Profil', icon: 'user-round' },
] as const;
export type DockItem = (typeof dockItems)[number]['label'];

const dockContour = (width: number, height: number) => {
  const center = width / 2;
  const lowerCurve = height - 36;
  return `M0 24 Q0 0 24 0 L${center - 91} 2 Q${center - 62} 2 ${center - 41} 23 ` +
    `Q${center - 20} 48 ${center} 48 Q${center + 21} 48 ${center + 42} 23 ` +
    `Q${center + 64} 0 ${center + 89} 0 H${width - 24} Q${width} 0 ${width} 24 ` +
    `V${lowerCurve} Q${width} ${height} ${width - 36} ${height} H36 Q0 ${height} 0 ${lowerCurve}Z`;
};

export function SoftDock({ palette, width, safeBottom, scale, onSelect, onAdd, demo = false, current = 'Beranda', labelStyle, renderIcon }: {
  renderIcon?: (name: (typeof dockItems)[number]['icon'] | 'plus', color: string, active: boolean) => ReactNode;
  palette: { dock: string; dockSelected: string; dockIdle: string; white: string }; width: number; safeBottom: number; scale: number;
  onSelect: (destination: DockItem) => void; onAdd: () => void; demo?: boolean; current?: DockItem; labelStyle?: TextStyle;
}) {
  const id = 'soft-fab-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const dockHeight = dock.height + Math.max(0, safeBottom - 22) + Math.max(0, scale - 1) * 55;
  const height = dockHeight + dock.overhang;
  const center = width / 2;
  const itemWidth = Math.min(78, Math.max(minimumTarget, width * 0.17));
  const clearance = dock.fab / 2 + itemWidth / 2 + 2;
  return (
    <View role="navigation" aria-label={demo ? 'Navigasi showcase' : 'Navigasi utama'} testID={demo ? 'soft-dock' : 'primary-navigation'} style={{ height }} pointerEvents="box-none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}
        style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden accessible={false}>
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={fabStops[0]} />
            <Stop offset="100%" stopColor={fabStops[1]} />
          </LinearGradient>
        </Defs>
        <Path d={dockContour(width, dockHeight)} transform={`translate(0 ${dock.overhang})`}
          fill={palette.dock} testID="soft-dock-path" />
        <Circle cx={center} cy={dock.fab / 2} r={dock.fab / 2} fill={`url(#${id})`} />
      </Svg>
      {dockItems.map(({ label, icon }, index) => {
        const active = label === current;
        const tint = active ? palette.dockSelected : palette.dockIdle;
        const anchor = (dock.labelCenters[index] / dock.width) * width;
        const x = index < 2 ? Math.min(anchor, center - clearance) : Math.max(anchor, center + clearance);
        return (
          <Fragment key={label}>
            {index === 2 && (
              <Pressable accessibilityRole="button" accessibilityLabel={demo ? 'Tambah transaksi contoh' : 'Tambah transaksi'}
                testID="soft-fab" onPress={onAdd}
                style={({ pressed }) => [s.fab, { left: center - dock.fab / 2 }, pressed && s.pressed]}>
                {renderIcon ? renderIcon('plus', palette.white, false) : <Icon name="plus" size={28} color={palette.white} />}
              </Pressable>
            )}
            <Pressable accessibilityRole="button" accessibilityLabel={label}
              accessibilityState={{ selected: active }} aria-current={active ? 'page' : undefined}
              onPress={() => onSelect(label)}
              style={({ pressed }) => [s.tab, { left: x - itemWidth / 2, width: itemWidth }, pressed && s.pressed]}>
              {renderIcon ? renderIcon(icon, tint, active) : <Icon name={icon} size={21} color={tint} />}
              <Text style={[active ? type.navActive : type.nav, s.center, wrap, labelStyle, { color: tint }]}>{label}</Text>
            </Pressable>
          </Fragment>
        );
      })}
    </View>
  );
}

export function SectionHeading({ title, action, actionLabel, onPress, palette, style, linkStyle }: {
  title: string; action: string; actionLabel?: string; onPress: () => void; palette: SoftPalette; style?: StyleProp<ViewStyle>; linkStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[s.heading, style]}>
      <Text accessibilityRole="header" style={[type.section, wrap, { color: palette.ink }]}>{title}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={actionLabel ?? `${action} • ${title}`} onPress={onPress}
        style={({ pressed }) => [s.sectionLink, linkStyle, pressed && s.pressed]}>
        <Text style={[type.action, { color: palette.accent }]}>{action} ›</Text>
      </Pressable>
    </View>
  );
}

export function Segments<T extends string>({ items, selected, onSelect, palette }: {
  items: readonly { key: T; name: string }[]; selected: T; onSelect: (item: T) => void; palette: SoftPalette;
}) {
  return (
    <View role="group" accessibilityLabel="Jenis arus kas"
      style={[s.segments, { backgroundColor: palette.panel }]}>
      {items.map(({ key, name }) => (
        <Pressable key={key} accessibilityRole="button" aria-pressed={selected === key}
          onPress={() => onSelect(key)}
          style={({ pressed }) => [s.segment, selected === key && { backgroundColor: palette.lavender }, pressed && s.pressed]}>
          <Text style={[type.action, wrap, s.center, { color: selected === key ? palette.accentOnTint : palette.ink }]}>
            {name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ProgressBar({ label, value, target, palette, children }: {
  label: string; value: number; target: number; palette: SoftPalette; children: ReactNode;
}) {
  const percent = target > 0 ? Math.max(0, Math.round(100 * value / target)) : 0;
  const fill = Math.min(100, percent);
  return (
    <View style={[s.progress, { backgroundColor: palette.panel }]}>
      <Text style={[type.amount, { color: palette.ink }]}>{label}</Text>
      {children}
      <View accessibilityRole="progressbar" accessibilityLabel={label}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={fill}
        aria-valuetext={target > 0 ? `${percent}%` : 'Target belum tersedia'}
        style={[s.track, { backgroundColor: palette.divider }]}>
        <View style={[s.track, { width: `${fill}%`, backgroundColor: palette.accent }]} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fab: { position: 'absolute', top: 0, width: dock.fab, height: dock.fab, borderRadius: dock.fab / 2,
    alignItems: 'center', justifyContent: 'center' },
  tab: { position: 'absolute', top: 61, minHeight: minimumTarget, alignItems: 'center', gap: 7 },
  center: { textAlign: 'center' },
  heading: { flexDirection: 'row', alignItems: 'center', gap: space.small, justifyContent: 'space-between' },
  sectionLink: { minWidth: minimumTarget, minHeight: minimumTarget, maxWidth: '43%',
    justifyContent: 'center', alignItems: 'flex-end', paddingRight: space.pair },
  pressed: { opacity: 0.72 },
  segments: { flexDirection: 'row', borderRadius: radius.segment, padding: space.hair, gap: space.hair },
  segment: { flex: 1, minHeight: minimumTarget, borderRadius: radius.segment - 3, justifyContent: 'center',
    alignItems: 'center', padding: space.hair },
  progress: { borderRadius: radius.row, padding: space.pair, gap: space.small },
  track: { height: 6, borderRadius: 3 },
});
