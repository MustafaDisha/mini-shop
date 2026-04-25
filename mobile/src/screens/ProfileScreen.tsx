import { Text, View, Switch } from "react-native";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { useTheme } from "../theme";
import { useAppState } from "../state/AppState";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faSun, faMoon } from "@fortawesome/free-solid-svg-icons";

export function ProfileScreen({
  onToggleTheme,
  onLogout,
}: {
  onToggleTheme: () => void;
  onLogout: () => void;
}) {
  const { palette, mode } = useTheme();
  const { user } = useAppState();

  const isDarkMode = mode === "dark";

  const handleLogout = async () => {
    onLogout();
  };
  console.log(user);

  return (
    <Screen>
      <Text
        style={{ color: palette.text }}
        className="mb-4 text-3xl font-extrabold px-4 pt-4"
      >
        Profile
      </Text>

      <View
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
        }}
        className="rounded-2xl border p-4 mx-4"
      >
        <View className="mb-4">
          <Text
            style={{ color: palette.mutedText, fontSize: 12, marginBottom: 4 }}
          >
            FULL NAME
          </Text>
          <Text
            style={{ color: palette.text, fontSize: 16, fontWeight: "500" }}
          >
            {user?.name || "User"}
          </Text>
        </View>

        <View className="mb-2">
          <Text
            style={{ color: palette.mutedText, fontSize: 12, marginBottom: 4 }}
          >
            EMAIL ADDRESS
          </Text>
          <Text style={{ color: palette.text, fontSize: 14 }}>
            {user?.email || "user@email.com"}
          </Text>
        </View>
      </View>

      <View
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
        }}
        className="mt-4 rounded-2xl border p-4 mx-4"
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <FontAwesomeIcon
              icon={isDarkMode ? faMoon : faSun}
              size={20}
              color={palette.text}
            />
            <Text
              style={{ color: palette.text, fontSize: 16, fontWeight: "500" }}
            >
              Dark Mode
            </Text>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={onToggleTheme}
            trackColor={{ false: palette.border, true: palette.primary }}
            thumbColor={isDarkMode ? "#FFFFFF" : "#FFFFFF"}
            ios_backgroundColor={palette.border}
          />
        </View>
      </View>

      <View className="px-4 mt-6">
        <Button
          label="Logout"
          onPress={handleLogout}
          style={{
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: palette.danger,
            borderRadius: 12,
          }}
          textStyle={{ color: palette.danger }}
        />
      </View>
    </Screen>
  );
}
