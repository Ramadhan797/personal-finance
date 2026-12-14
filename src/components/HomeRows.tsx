import { useId, type ComponentProps, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, glass, space, type } from '../design/theme';
import { HomeIcon } from './HomeIcon';

type Icon = ComponentProps<typeof HomeIcon>['name'];

export function HomeSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={s.section}>
      <Text accessibilityRole="header" style={s.heading}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export function HomeRow({
  icon,
  title,
  caption,
  value,
  onPress,
}: {
  icon: Icon;
  title: string;
  caption?: string;
  value?: string;
  onPress?: () => void;
}) {
  const id = useId();
  const description = [caption ? id + '-caption' : '', value ? id + '-value' : '']
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      <View style={s.badge} aria-hidden accessibilityElementsHidden>
        <HomeIcon name={icon} size={16} color={colors.link} />
      </View>
      <View style={s.details}>
        <Text style={s.title}>{title}</Text>
        {!!caption && (
          <Text nativeID={id + '-caption'} style={s.caption}>
            {caption}
          </Text>
        )}
      </View>
      {!!value && (
        <Text nativeID={id + '-value'} style={s.value}>
          {value}
        </Text>
      )}
      {!!onPress && <HomeIcon name="chevron" size={12} color={colors.muted} />}
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      aria-describedby={Platform.OS === 'web' && description ? description : undefined}
      accessibilityHint={caption}
      accessibilityValue={value ? { text: value } : undefined}
      style={({ pressed }) => [s.row, pressed && s.pressed]}
      onPress={onPress}
    >
      {content}
    </Pressable>
  ) : (
    <View style={s.row}>{content}</View>
  );
}

const s = StyleSheet.create({
  section: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    paddingTop: space.md,
    gap: space.xs,
  },
  heading: { ...type.section, fontSize: 16, color: colors.text, paddingBottom: space.xs },
  row: {
    minHeight: glass.target,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
  pressed: { backgroundColor: colors.panel },
  badge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: colors.selected,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: { flex: 1, minWidth: 0, gap: 2 },
  title: { ...type.body, fontSize: 14, fontWeight: '600', color: colors.text },
  caption: { ...type.secondary, fontSize: 12, color: colors.muted },
  value: {
    ...type.hero,
    fontSize: 13,
    letterSpacing: 0,
    color: colors.text,
    flexShrink: 1,
    maxWidth: '47%',
    textAlign: 'right',
  },
});
