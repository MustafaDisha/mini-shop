export function httpError(
  statusCode: number,
  message: string,
  error = "Error",
) {
  const err = new Error(message);
  (err as any).statusCode = statusCode;
  (err as any).name = error;
  return err;
}
