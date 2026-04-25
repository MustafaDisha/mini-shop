import { useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { useTheme } from "../theme";
import { sendResetPasswordEmail } from "../services/auth.service";

export function ForgotPasswordScreen({ onBack }: { onBack: () => void }) {
  const { palette } = useTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email address");
      return;
    }
    try {
      setLoading(true);
      await sendResetPasswordEmail(email);
      Alert.alert("Email sent", "Check your inbox for a password reset link.", [
        { text: "ok" }
      ]);
    } catch (err) {
      Alert.alert("Failed to send", err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={{ color: palette.text, fontSize: 32, fontWeight: "800", paddingHorizontal: 16, paddingTop: 16, marginBottom: 24 }}>
        Forgot Password
      </Text>
      <View style={{ gap: 16 }}>
        <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@email.com" />
        <Button label="Send reset email" onPress={handleReset} loading={loading} />
      </View>
      <TouchableOpacity onPress={onBack} style={{ marginTop: 16, paddingHorizontal: 16 }}>
        <Text style={{ color: palette.mutedText }}>Back to login</Text>
      </TouchableOpacity>
    </Screen>
  );
}