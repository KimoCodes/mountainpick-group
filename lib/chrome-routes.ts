/** Routes that render their own full-page layout: no global header or footer. */
export const CHROME_HIDDEN = ["/signup", "/login", "/admin"];

export function isChromeHidden(pathname: string | null): boolean {
  if (!pathname) return false;
  return CHROME_HIDDEN.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}