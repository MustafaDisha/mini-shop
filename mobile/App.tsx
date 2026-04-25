import { NavigationContainer } from "@react-navigation/native";
import { Alert, StatusBar } from "react-native";
import { ThemeProvider, useTheme } from "./src/theme";
import { AppStateProvider, useAppState } from "./src/state/AppState";
import { LoginScreen } from "./src/screens/LoginScreen";
import { SignupScreen } from "./src/screens/SignupScreen";
import { ForgotPasswordScreen } from "./src/screens/ForgotPasswordScreen";
import { ResetPasswordScreen } from "./src/screens/ResetPasswordScreen";
import { TabNavigator } from "./src/navigation/TabNavigator";
import { useEffect } from "react";
import * as Linking from "expo-linking";
import { supabase } from "./src/services/supabase";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppStateProvider>
          <RootNavigation />
        </AppStateProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNavigation() {
  const { isHydrating, isAuthed, authScreen, setAuthScreen, logout } =
    useAppState();
  const { palette, mode } = useTheme();

  useEffect(() => {
    let recoveryTimeout: ReturnType<typeof setTimeout>;
    let isRecoveryValid = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("🔐 Supabase auth event:", event);

      if (event === "PASSWORD_RECOVERY") {
        console.log("✅ PASSWORD_RECOVERY event received - link is valid");
        isRecoveryValid = true;
        clearTimeout(recoveryTimeout);
        setAuthScreen("reset-password");
      }
    });

    const linkSubscription = Linking.addEventListener("url", ({ url }) => {
      console.log("🔗 Deep link received in App:", url);

      if (
        url.includes("reset-password") ||
        url.includes("type=recovery") ||
        url.includes("#access_token")
      ) {
        console.log(
          "📱 Reset link detected, waiting for Supabase verification...",
        );

        // Set timeout to redirect if PASSWORD_RECOVERY never fires
        recoveryTimeout = setTimeout(() => {
          if (!isRecoveryValid) {
            console.log(
              "⏱ No PASSWORD_RECOVERY event received - link is invalid or expired",
            );
            Alert.alert(
              "Invalid Reset Link",
              "This password reset link is invalid or has expired. Please request a new one.",
              [{ text: "OK", onPress: () => setAuthScreen("login") }],
            );
          }
        }, 8000); // Increased to 8 seconds to give Supabase more time

        setAuthScreen("reset-password");
      }
    });

    Linking.getInitialURL().then((url) => {
      if (
        url &&
        (url.includes("reset-password") ||
          url.includes("type=recovery") ||
          url.includes("#access_token"))
      ) {
        console.log("📱 Initial URL is reset link:", url);

        recoveryTimeout = setTimeout(() => {
          if (!isRecoveryValid) {
            console.log("⏱ No PASSWORD_RECOVERY event from initial URL");
            Alert.alert(
              "Invalid Reset Link",
              "This password reset link is invalid or has expired. Please request a new one.",
              [{ text: "OK", onPress: () => setAuthScreen("login") }],
            );
          }
        }, 8000);

        setAuthScreen("reset-password");
      }
    });

    return () => {
      clearTimeout(recoveryTimeout);
      subscription.unsubscribe();
      linkSubscription.remove();
    };
  }, []);

  if (isHydrating) return null;

  const isDarkMode = mode === "dark";

  return (
    <>
      <StatusBar
        barStyle={isDarkMode ? "light-content" : "dark-content"}
        backgroundColor={palette.background}
        translucent={false}
      />
      <NavigationContainer>
        {!isAuthed ? (
          authScreen === "login" ? (
            <LoginScreen
              onLogin={() => {}}
              onGoSignup={() => setAuthScreen("signup")}
              onGoForgot={() => setAuthScreen("forgot")}
            />
          ) : authScreen === "signup" ? (
            <SignupScreen
              onSignup={() => {}}
              onBack={() => setAuthScreen("login")}
            />
          ) : authScreen === "forgot" ? (
            <ForgotPasswordScreen onBack={() => setAuthScreen("login")} />
          ) : authScreen === "reset-password" ? (
            <ResetPasswordScreen onSuccess={() => setAuthScreen("login")} />
          ) : null
        ) : (
          <TabNavigator />
        )}
      </NavigationContainer>
    </>
  );
}
