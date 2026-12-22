import type { z } from 'zod';

/**
 * A data file checked against its schema in Node (tests, scripts, the build) and trusted in the browser: CI never ships
 * a file that fails, and re-checking hundreds of cards held up a phone's first screen.
 */
export function checked<S extends z.ZodTypeAny>(schema: S, data: unknown): z.output<S> {
  return typeof window === 'undefined' ? schema.parse(data) : (data as z.output<S>);
}
