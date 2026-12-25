/** Text that is HTML already. Anything else is escaped when it goes into a page. */
export interface Html {
  html: string;
}

type Part = string | number | Html | Html[];

function toHtml(part: Part): string {
  if (Array.isArray(part)) return part.map(({ html }) => html).join('');
  if (typeof part === 'object') return part.html;
  return String(part).replaceAll(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

export function html(text: TemplateStringsArray, ...parts: Part[]): Html {
  return { html: String.raw({ raw: text }, ...parts.map(toHtml)) };
}
