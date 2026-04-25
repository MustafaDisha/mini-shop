import { useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Screen } from "../components/Screen";
import { useTheme } from "../theme";
import { useAppState } from "../state/AppState";

export function SignupScreen({ onSignup, onBack }: { onSignup: () => void; onBack: () => void }) {
  const { palette } = useTheme();
  const { signup } = useAppState();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name.trim()) { Alert.alert("Sign up failed", "Name is required"); return; }
    if (!email.trim()) { Alert.alert("Sign up failed", "Email is required"); return; }
    if (!password) { Alert.alert("Sign up failed", "Password is required"); return; }
    if (password.length < 6) { Alert.alert("Sign up failed", "Password must be at least 6 characters"); return; }

    try {
      setLoading(true);
      const success = await signup(email, password, name);
      if (success) {
        onSignup();
      } else {
        Alert.alert("Sign up failed", "Could not create account. Please try again.");
      }
    } catch (err) {
      Alert.alert("Sign up failed", err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={{ color: palette.text, fontSize: 32, fontWeight: "800", paddingHorizontal: 16, paddingTop: 16, marginBottom: 24 }}>
        Sign up
      </Text>
      <View style={{ paddingHorizontal: 16, gap: 16 }}>
        <Input label="Name" value={name} onChangeText={setName} />
        <Input label="Email" value={email} onChangeText={setEmail} />
        <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <Button label="Create account" onPress={handleSignup} loading={loading} />
      </View>
      <TouchableOpacity onPress={onBack} style={{ marginTop: 16, paddingHorizontal: 16 }}>
        <Text style={{ color: palette.mutedText }}>Back to login</Text>
      </TouchableOpacity>
    </Screen>
  );
}