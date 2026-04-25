import { useTheme } from "../theme";
import { Button } from "./Button";

type Props = {
  loading?: boolean;
  error?: string;
  onClose: () => void;
};

export function AlertModal({ loading, error, onClose }: Props) {
  if (!loading && !error) return null;

  const { palette } = useTheme();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        className="w-full max-w-md rounded-2xl border border-[#213458] p-5 shadow-xl"
        style={{ backgroundColor: palette.surface }}
      >
        {loading && (
          <>
            <p className="text-lg font-semibold">Processing...</p>
            <p className="mt-2 text-sm text-slate-500">
              Please wait while data is being fetched or updated.
            </p>
          </>
        )}
        {!!error && (
          <>
            <p className="text-lg font-semibold text-red-400">Request failed</p>
            <p className="mt-2 text-sm text-slate-300">{error}</p>
            <div className="mt-4">
              <Button label="Close" onClick={onClose} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
