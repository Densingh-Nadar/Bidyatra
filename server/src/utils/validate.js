import { HttpError } from './errors.js';

export function parse(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'form';
      fields[key] ??= issue.message;
    }
    throw new HttpError(400, Object.values(fields)[0], { fields });
  }
  return result.data;
}
