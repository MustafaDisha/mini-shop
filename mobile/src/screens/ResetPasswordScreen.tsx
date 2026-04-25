import { useState, useEffect } from "react";
import { Alert, Text, View, ActivityIndicator } from "react-native";
import * as Linking from "expo-linking";
import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { useTheme } from "../theme";
import { supabase } from "../services/supabase";

export function ResetPasswordScreen({ onSuccess }: { onSuccess: () => void }) {
  const { palette } = useTheme();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleRecoverySession = async () => {
      try {
        console.log("Checking for recovery session...");

        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          console.error("Session error:", sessionError);
          setError("Invalid reset link");
          setIsProcessing(false);
          return;
        }

        if (session) {
          console.log("Recovery session found session is : ", session);
          setIsProcessing(false);
        } else {
          const url = await Linking.getInitialURL();
          console.log("Initial URL:", url);

          if (url) {
            console.log('url: ', url)
            const tokenMatch = url.match(/[?&]token=([^&]+)/) || url.match(/#access_token=([^&]+)/);
            if (tokenMatch) {
              const token = tokenMatch[1];
              console.log("Token found, verifying...");

              const { error: verifyError } = await supabase.auth.verifyOtp({
                token_hash: token,
                type: 'recovery',
              });

              if (verifyError) {
                console.error("Verify error:", verifyError);
                setError(verifyError.message);
              } else {
                console.log("Token verified, recovery session established");
              }
            }
          }
          setIsProcessing(false);
        }
      } catch (err) {
        console.error("Error:", err);
        setError("Failed to process reset link");
        setIsProcessing(false);
      }
    };

    handleRecoverySession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("Auth state changed:", event);

      if (event === 'PASSWORD_RECOVERY') {
        console.log("Password recovery mode active");
        setIsProcessing(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleReset = async () => {
    if (!password) {
      Alert.alert("Error", "Please enter a new password");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }
    if (password !== confirm) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        console.error("Update error:", updateError);
        Alert.alert("Error", updateError.message);
        return;
      }

      console.log("Password updated successfully");

      await supabase.auth.signOut();

      Alert.alert(
        "Success",
        "Your password has been updated. Please login with your new password.",
        [{ text: "OK", onPress: onSuccess }]
      );
    } catch (err) {
      console.error("Reset error:", err);
      Alert.alert("Error", err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (isProcessing) {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={palette.primary} />
          <Text style={{ color: palette.mutedText, marginTop: 16, paddingHorizontal: 32, textAlign: "center" }}>
            Verifying your reset link...
          </Text>
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 16 }}>
          <Text style={{ color: palette.danger, fontSize: 16, textAlign: "center", marginBottom: 16 }}>
            {error}
          </Text>
          <Button label="Back to Login" onPress={onSuccess} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={{ color: palette.text, fontSize: 32, fontWeight: "800", paddingHorizontal: 16, paddingTop: 16, marginBottom: 24 }}>
        Reset Password
      </Text>
      <View style={{ paddingHorizontal: 16, gap: 16 }}>
        <Input
          label="New Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Input
          label="Confirm Password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />
        <Button
          label="Update Password"
          onPress={handleReset}
          loading={loading}
        />
      </View>
    </Screen>
  );
}
