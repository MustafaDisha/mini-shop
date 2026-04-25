import { Button } from "../components/Button";
import { Page } from "../components/Page";
import { signOut } from "../services/auth.service";
import { useAppState } from "../state/AppState";
import { useTheme } from "../theme";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSun,
  faMoon,
  faUser,
  faEnvelope,
} from "@fortawesome/free-solid-svg-icons";

export function ProfileScreen({
  mode,
  onToggleTheme,
  onLogout,
}: {
  mode: string;
  onToggleTheme: () => void;
  onLogout: () => void;
}) {
  const { palette } = useTheme();
  const { user } = useAppState();
  const isDarkMode = mode === "dark";

  const handleLogout = async () => {
    await signOut();
    onLogout();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold" style={{ color: palette.text }}>
        Profile
      </h2>
      <Page>
        <div className="space-y-4">
          <div>
            <label
              className="block text-sm font-medium mb-1"
              style={{ color: palette.mutedText }}
            >
              FULL NAME
            </label>
            <div className="flex items-center gap-2">
              <FontAwesomeIcon
                icon={faUser}
                style={{ color: palette.mutedText }}
              />
              <p
                className="text-base font-medium"
                style={{ color: palette.text }}
              >
                {user?.name || "User"}
              </p>
            </div>
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-1"
              style={{ color: palette.mutedText }}
            >
              EMAIL ADDRESS
            </label>
            <div className="flex items-center gap-2">
              <FontAwesomeIcon
                icon={faEnvelope}
                style={{ color: palette.mutedText }}
              />
              <p className="text-sm" style={{ color: palette.text }}>
                {user?.email || "user@email.com"}
              </p>
            </div>
          </div>
        </div>
      </Page>
      <Page>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FontAwesomeIcon
              icon={isDarkMode ? faMoon : faSun}
              size="lg"
              style={{ color: palette.text }}
            />
            <span
              className="text-base font-medium"
              style={{ color: palette.text }}
            >
              Dark Mode
            </span>
          </div>
          <button
            onClick={onToggleTheme}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2`}
            style={{
              backgroundColor: isDarkMode ? palette.primary : palette.mutedText,
            }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
              style={{
                transform: isDarkMode ? "translateX(6px)" : "translateX(1px)",
              }}
            />
          </button>
        </div>
      </Page>

      <div className="pt-4">
        <Button
          label="Logout"
          onClick={handleLogout}
          className="!text-[#DC2626]"
          style={{
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: "#DC2626",
            borderRadius: "0.75rem",
          }}
        />
      </div>
    </div>
  );
}
