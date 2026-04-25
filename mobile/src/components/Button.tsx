import { ActivityIndicator, Text, TouchableOpacity, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { useTheme } from "../theme";

type Props = {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  loading?: boolean;
};

export function Button({ label, onPress, style, textStyle, disabled, loading }: Props) {
  const { palette } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[{ backgroundColor: disabled || loading ? palette.mutedText : palette.primary }, style]}
      className="rounded-2xl px-4 py-3"
    >
      {loading
        ? <ActivityIndicator color={palette.primaryText} />
        : <Text style={[{ color: palette.primaryText }, textStyle]} className="text-center font-semibold tracking-wide">{label}</Text>
      }
    </TouchableOpacity>
  );
}