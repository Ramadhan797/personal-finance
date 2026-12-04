import { Text, View, Pressable } from 'react-native';
import { icons, palette } from '../domain/catalog';
import { ui } from './controls';
import { colors } from '../design/theme';
const names = ['Emas', 'Sian', 'Ungu', 'Jingga', 'Mint', 'Merah muda'];
export function Appearance({
  icon,
  color,
  setIcon,
  setColor,
}: {
  icon: string;
  color: string;
  setIcon: (s: string) => void;
  setColor: (s: string) => void;
}) {
  return (
    <>
      <Text style={ui.label}>Ikon</Text>
      <View style={ui.wrap}>
        {icons.map((x) => (
          <Pressable
            key={x}
            accessibilityLabel={'Ikon ' + x}
            accessibilityRole="button"
            accessibilityState={{ selected: x === icon }}
            style={[ui.button, x === icon && { borderWidth: 1, borderColor: color }]}
            onPress={() => setIcon(x)}
          >
            <Text style={[ui.text, { color }]}>{x}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={ui.label}>Warna</Text>
      <View style={ui.wrap}>
        {palette.map((x, i) => (
          <Pressable
            key={x}
            accessibilityLabel={names[i]}
            accessibilityRole="button"
            accessibilityState={{ selected: x === color }}
            onPress={() => setColor(x)}
            style={{
              backgroundColor: x,
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.canvas, fontSize: 19 }}>{x === color ? '✓' : ''}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}
