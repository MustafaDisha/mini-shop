import { LoginScreen } from "../screens/LoginScreen";
import { SignupScreen } from "../screens/SignupScreen";

type AuthNavigatorProps = {
  authView: "login" | "signup";
  onGoSignup: () => void;
  onSignup: (email: string, password: string, name: string) => Promise<void>;
  onBackToLogin: () => void;
};

export function AuthNavigator({
  authView,
  onGoSignup,
  onSignup,
  onBackToLogin,
}: AuthNavigatorProps) {
  return (
    <div className="p-4 md:p-6">
      {authView === "login" ? (
        <LoginScreen onGoSignup={onGoSignup} />
      ) : (
        <SignupScreen onSignup={onSignup} onBack={onBackToLogin} />
      )}
    </div>
  );
}
