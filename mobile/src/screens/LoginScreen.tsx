import { useState } from "react";
import { Alert, Platform, Text, TouchableOpacity, View } from "react-native";
import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { useTheme } from "../theme";
import { useAppState } from "../state/AppState";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

type Props = {
  onLogin: () => void;
  onGoSignup: () => void;
  onGoForgot: () => void;
};

export function LoginScreen({ onLogin, onGoSignup, onGoForgot }: Props) {
  const { palette } = useTheme();
  const { login } = useAppState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);
      const success = await login(email, password);
      if (success) {
        onLogin();
      } else {
        Alert.alert("Login failed", "Invalid email or password");
      }
    } catch (err: any) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      Alert.alert("Login failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text
        style={{ color: palette.text }}
        className="mb-6 text-xl text-center font-bold"
      >
        Login
      </Text>
      <View className="gap-4">
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@email.com"
        />

        <View className="relative">
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            placeholder="••••••••"
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-9"
            style={{ top: Platform.OS === "ios" ? 36 : 32 }}
          >
            <FontAwesomeIcon
              icon={showPassword ? faEyeSlash : faEye}
              size={18}
              color={palette.mutedText}
            />
          </TouchableOpacity>
        </View>

        <Button label="Login" onPress={handleLogin} loading={loading} />
      </View>
      <TouchableOpacity onPress={onGoForgot} className="mt-4">
        <Text style={{ color: palette.primary }}>Forgot password ?</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onGoSignup} className="mt-2">
        <Text style={{ color: palette.mutedText }}>No account ? Sign up</Text>
      </TouchableOpacity>
    </Screen>
  );
}
