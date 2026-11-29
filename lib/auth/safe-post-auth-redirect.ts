export function safePostAuthRedirect(value: string | null, fallback: string): string {
  if (
    !value
    || !value.startsWith("/")
    || value.startsWith("//")
    || value.includes("\\")
    || /[\u0000-\u001f]/.test(value)
  ) {
    return fallback;
  }

  try {
    const url = new URL(value, "https://credence-craft.invalid");
    if (url.origin !== "https://credence-craft.invalid" || url.pathname.startsWith("//")) {
      return fallback;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
