/** Pages kept in the codebase but unreachable from nav, footer, home, or direct URL. */
export const disabledPages = {
  "/solutions": true,
  "/downloads": true,
} as const;

export function isPageDisabled(path: string) {
  return path in disabledPages;
}
