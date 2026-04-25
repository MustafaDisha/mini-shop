import { SafeAreaView } from "react-native-safe-area-context";
import { View, type StyleProp, type ViewStyle } from "react-native";
import type { ReactNode } from "react";
import { useTheme } from "../theme";

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { palette } = useTheme();
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[{ backgroundColor: palette.background }, style]} className="flex-1">
      <View className="flex-1 px-4">{children}</View>
    </SafeAreaView>
  );
}
