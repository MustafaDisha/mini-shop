import { useState } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { useAppState } from "../state/AppState";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

export function LoginScreen({
  onGoSignup,
}: {
  onGoSignup: () => void;
}) {
  const { loginSuccess } = useAppState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("Email is required");
      return false;
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    } else {
      setEmailError("");
      return true;
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (emailError) validateEmail(value);
  };

  const handleLogin = async () => {
    const isEmailValid = validateEmail(email);
    if (!isEmailValid) return;
    if (!password) {
      setEmailError("Password is required");
      return;
    }

    setLoading(true);
    const success = await loginSuccess(email, password);
    setLoading(false);

    if (!success) {
      setEmailError("Invalid email or password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="mx-auto w-full max-w-md space-y-4">
        <h1 className="text-3xl font-bold">Login</h1>

        <div>
          <Input label="Email" value={email} onChange={handleEmailChange} />
          {emailError && (
            <p className="text-red-500 text-sm mt-1">{emailError}</p>
          )}
        </div>

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={setPassword}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-9 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
          </button>
        </div>

        <Button
          label={loading ? "Logging in..." : "Login"}
          onClick={handleLogin}
          className="!w-full"
          disabled={loading}
        />

        <button onClick={onGoSignup} className="block text-sm text-slate-500">
          No account? Sign up
        </button>
      </div>
    </div>
  );
}