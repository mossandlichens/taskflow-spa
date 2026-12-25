/** The theme tokens of the app as CSS that follows the device, so that the dashboard has the same colours. */
export function readTokens(css: string): string {
  const light = /^:root \{[^}]*\}/m.exec(css)?.[0];
  const dark = /^\.dark (\{[^}]*\})/m.exec(css)?.[1];
  if (!light || !dark) throw new Error('The light and dark theme tokens were not found.');
  return `${light}\n@media (prefers-color-scheme: dark) {\n:root ${dark}\n}\n`;
}
