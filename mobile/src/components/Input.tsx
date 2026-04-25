import { Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { useTheme } from "../theme";

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};

export function Input({ label, value, onChangeText, secureTextEntry, placeholder, style, inputStyle }: Props) {
  const { palette } = useTheme();
  return (
    <View style={style}>
      <Text style={{ color: palette.text }} className="mb-2 font-medium">
        {label}
      </Text>
      <TextInput
        value={value}
        placeholder={placeholder}
        placeholderTextColor={palette.mutedText}
        secureTextEntry={secureTextEntry}
        onChangeText={onChangeText}
        style={[{ color: palette.text, borderColor: palette.border, backgroundColor: palette.surface }, inputStyle]}
        className="rounded-xl border px-4 py-3"
      />
    </View>
  );
}
