export function readCookieFromHeader(
  header: string | null | undefined,
  name: string,
): string | undefined {
  if (!header) {
    return undefined;
  }
  const parts = header.split(/;\s*/);
  const prefix = `${name}=`;
  const match = parts.find((part) => part.startsWith(prefix));
  if (!match) {
    return undefined;
  }
  try {
    return decodeURIComponent(match.slice(prefix.length));
  } catch {
    return match.slice(prefix.length);
  }
}
