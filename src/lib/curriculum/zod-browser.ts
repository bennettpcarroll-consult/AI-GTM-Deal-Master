/**
 * What the browser gets in place of zod (next.config.mjs), 13 KB lighter on every screen. Schemas describe the
 * curriculum files, and `checked` runs them only in Node, where CI proves the files; in the browser they are only ever
 * built, never used. So building one does nothing here, and running one is a mistake that says so.
 */
const RUNS = new Set<PropertyKey>(['parse', 'safeParse', 'parseAsync', 'safeParseAsync']);

const inert: unknown = new Proxy(() => undefined, {
  apply: () => inert,
  get: (_target, key) => {
    if (RUNS.has(key)) throw new Error('Schemas run only in Node: read the file through checked()');
    return inert;
  }
});

export const z = inert;
