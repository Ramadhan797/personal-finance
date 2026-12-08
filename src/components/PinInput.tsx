import { Text, TextInput, View } from 'react-native';
import { ui } from './controls';

export function PinInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        secureTextEntry
        keyboardType="number-pad"
        maxLength={6}
        autoComplete="off"
        autoCorrect={false}
        textContentType="none"
        value={value}
        onChangeText={onChange}
        style={ui.input}
      />
    </View>
  );
}
