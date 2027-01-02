// Shared by the server-rendered table of contents and the MDX heading component.
export function sectionId(text: string) {
  return (
    'section-' +
    text
      .trim()
      .toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-$/, '')
  );
}

export function plainHeadings(body: string) {
  return Array.from(body.matchAll(/^## ([^\n]+)$/gm), (m) => m[1]!.trim()).filter(
    (title) => !/[<*_`[\]{}&]/.test(title),
  );
}
