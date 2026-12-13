import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Feedback, Page } from '../components/controls';
import { colors, space, type } from '../design/theme';

export function FinanceForm({
  title,
  children,
  onBack,
  label,
  busy,
  error,
  onSave,
}: {
  title: string;
  children: ReactNode;
  onBack?: () => void;
  label: string;
  busy: boolean;
  error: string;
  onSave: () => void;
}) {
  const safe = useSafeAreaInsets();
  return (
    <Page
      title={title}
      onBack={onBack}
      largeTitle
      footer={
        <View
          style={[
            styles.footer,
            {
              paddingBottom: Math.max(space.md, safe.bottom),
              paddingLeft: space.lg + safe.left,
              paddingRight: space.lg + safe.right,
            },
          ]}
        >
          <Feedback message={error} />
          <Button primary disabled={busy} label={busy ? 'Menyimpan…' : label} onPress={onSave} />
        </View>
      }
    >
      {children}
    </Page>
  );
}

export function FormGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { padding: space.lg, gap: space.md, borderRadius: 22, backgroundColor: colors.dock },
  title: { ...type.section, color: colors.text },
  footer: {
    gap: space.sm,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    backgroundColor: colors.canvas,
  },
});
